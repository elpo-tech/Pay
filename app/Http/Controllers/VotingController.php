<?php

namespace App\Http\Controllers;

use App\Models\Contest;
use App\Models\Nominee;
use App\Models\Order;
use App\Services\Mpesa;
use App\Services\Payments;
use App\Support\PhoneNumber;
use App\Support\Sms;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class VotingController extends Controller
{
    public function index()
    {
        return inertia('site/contests', [
            'contests' => Contest::where('status', 'published')
                ->where('visibility', 'public')
                ->where('ends_at', '>', now())
                ->orderBy('ends_at')
                ->paginate(12)
                ->through(fn(Contest $c) => [
                    'slug' => $c->slug,
                    'title' => $c->title,
                    'banner' => $c->banner_path ? "/storage/{$c->banner_path}" : null,
                    'closes' => $c->ends_at->format('D, j M Y, g:i A'),
                    'price' => $c->mode === 'free' ? 0 : $c->price_cents / 100,
                ]),
        ]);
    }

    public function show(Contest $contest)
    {
        abort_unless(in_array($contest->status, ['published', 'paused']), 404);

        $closed = $contest->ends_at->copy()->addMinutes(2)->isPast();
        // The server decides what may be seen, so hidden counts never reach the browser.
        $showCounts = $closed || $contest->results === 'live';
        $showRanks = $showCounts || $contest->results === 'ranks';

        return Inertia::render('site/contest', [
            'contest' => [
                ...$contest->only('title', 'slug', 'description', 'rules', 'mode', 'fee_mode'),
                'price' => $contest->price_cents / 100,
                'banner' => $contest->banner_path ? "/storage/{$contest->banner_path}" : null,
                'opens' => $contest->starts_at->format('D, j M Y, g:i A'),
                'closes' => $contest->ends_at->format('D, j M Y, g:i A'),
                'open' => $this->isOpen($contest),
                'final' => $contest->finalized_at !== null,
                'linkOnly' => $contest->visibility === 'link',
            ],
            // Published final results never change.
            'categories' => $contest->final_results ?? $contest->categories()->with('nominees')->orderBy('id')->get()->map(fn($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'nominees' => $c->nominees
                    ->sortBy($showRanks ? [['votes_count', 'desc'], ['id', 'asc']] : 'id')
                    ->values()
                    ->map(fn($n, $i) => [
                        ...$n->only('id', 'name', 'bio', 'code'),
                        'photo' => $n->photo_path ? "/storage/{$n->photo_path}" : null,
                        'votes' => $showCounts ? $n->votes_count : null,
                        'rank' => $showRanks ? $i + 1 : null,
                    ]),
            ]),
        ])->withViewData(['og' => [
            'title' => "Vote: {$contest->title}",
            'description' => Str::limit($contest->description, 150),
            'image' => $contest->banner_path ? url("storage/{$contest->banner_path}") : null,
        ]]);
    }

    public function sendCode(Request $request, Contest $contest)
    {
        [$phone, $nominee] = $this->freeRequest($request, $contest);

        $this->ensureNotVoted($nominee, $phone);

        // Limits SMS costs and stops someone flooding a number.
        if (
            ! RateLimiter::attempt("vote-otp:{$phone}", 3, fn() => true, 600)
            || ! RateLimiter::attempt('vote-otp-ip:' . $request->ip(), 30, fn() => true, 3600)
        ) {
            throw ValidationException::withMessages(['phone' => 'Too many codes. Try again later.']);
        }

        $code = (string) random_int(100000, 999999);
        Cache::put("vote-otp:{$contest->id}:{$phone}", Hash::make($code), 300);
        RateLimiter::clear("vote-check:{$contest->id}:{$phone}");
        Sms::send($phone, "Your ELPO PAY voting code is {$code}.");

        return back()->with('success', 'Code sent.');
    }

    public function freeVote(Request $request, Contest $contest)
    {
        [$phone, $nominee] = $this->freeRequest($request, $contest);
        $request->validate(['code' => ['required', 'digits:6']]);

        $key = "vote-otp:{$contest->id}:{$phone}";
        $hash = Cache::get($key);

        if (! $hash || ! RateLimiter::attempt("vote-check:{$contest->id}:{$phone}", 5, fn() => true, 300)) {
            throw ValidationException::withMessages(['code' => 'Code expired. Request a new one.']);
        }

        if (! Hash::check($request->input('code'), $hash)) {
            throw ValidationException::withMessages(['code' => 'Wrong code.']);
        }

        $this->ensureNotVoted($nominee, $phone);

        try {
            DB::transaction(function () use ($contest, $nominee, $phone) {
                DB::table('votes')->insert([
                    'contest_id' => $contest->id,
                    'contest_category_id' => $nominee->contest_category_id,
                    'nominee_id' => $nominee->id,
                    'phone' => $phone,
                    'quantity' => 1,
                    'free_day' => now()->toDateString(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $nominee->increment('votes_count');
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['code' => 'You have already voted in this category today.']);
        }

        Cache::forget($key);

        return back()->with('success', "Your vote for {$nominee->name} is counted.");
    }

    public function pay(Request $request, Contest $contest, Mpesa $mpesa, Payments $payments)
    {
        abort_unless($this->isOpen($contest) && $contest->mode !== 'free', 409);

        $request->merge(['phone' => PhoneNumber::normalize($request->input('phone'))]);
        $data = $request->validate([
            'phone' => ['required'],
            'nominee_id' => ['required', 'integer'],
            'quantity' => ['required', 'integer', 'min:1', 'max:5000'],
        ], ['phone.required' => 'Enter a valid Kenyan number.']);

        $nominee = $contest->nominees()->findOrFail($data['nominee_id']);
        $price = (int) $contest->price_cents;
        $base = $price * $data['quantity'];
        $fee = (int) round($price * 0.05) * $data['quantity'];
        $pass = $contest->fee_mode === 'pass';
        $total = (int) ceil(($base + ($pass ? $fee : 0)) / 100) * 100;

        if ($total > 25000000) {
            throw ValidationException::withMessages(['quantity' => 'One payment cannot be more than KES 250,000.']);
        }

        // Stops a second PIN prompt while one is already on the phone.
        if (! Cache::add("vote-stk:{$data['phone']}", true, 30)) {
            throw ValidationException::withMessages(['phone' => 'Wait 30 seconds before trying again.']);
        }

        $order = Order::create([
            'contest_id' => $contest->id,
            'reference' => Str::random(32),
            'name' => 'Voter',
            'phone' => $data['phone'],
            'items' => [['nominee_id' => $nominee->id, 'qty' => (int) $data['quantity']]],
            'total_cents' => $total,
            'commission_cents' => $pass ? $total - $base : $fee,
            'status' => 'pending',
        ]);

        try {
            $id = $mpesa->stkPush($order->phone, intdiv($total, 100), "VOTE{$order->id}");
            $order->update(['checkout_request_id' => $id]);
        } catch (\Throwable $e) {
            report($e);
            $payments->release($order, 'failed');

            throw ValidationException::withMessages(['phone' => 'We could not reach M-Pesa. Please try again.']);
        }

        return redirect("/votes/{$order->reference}");
    }

    public function status(Order $order, Payments $payments)
    {
        abort_unless($order->contest_id, 404);

        $payments->refresh($order);
        $order->refresh();
        $item = $order->items[0];

        return inertia('site/vote-status', [
            'order' => [
                'status' => $order->status,
                'total' => $order->total_cents / 100,
                'quantity' => $item['qty'],
                'nominee' => Nominee::find($item['nominee_id'])?->name,
                'slug' => $order->contest->slug,
            ],
        ]);
    }

    private function freeRequest(Request $request, Contest $contest): array
    {
        abort_unless($this->isOpen($contest) && $contest->mode !== 'paid', 409);

        $request->merge(['phone' => PhoneNumber::normalize($request->input('phone'))]);
        $data = $request->validate(
            ['phone' => ['required'], 'nominee_id' => ['required', 'integer']],
            ['phone.required' => 'Enter a valid Kenyan number.'],
        );

        return [$data['phone'], $contest->nominees()->findOrFail($data['nominee_id'])];
    }

    private function ensureNotVoted(Nominee $nominee, string $phone): void
    {
        $voted = DB::table('votes')
            ->where('contest_category_id', $nominee->contest_category_id)
            ->where('phone', $phone)
            ->where('free_day', now()->toDateString())
            ->exists();

        if ($voted) {
            throw ValidationException::withMessages(['phone' => 'This number has used today\'s free vote in this category.']);
        }
    }

    private function isOpen(Contest $contest): bool
    {
        return $contest->status === 'published' && now()->between($contest->starts_at, $contest->ends_at);
    }
}
