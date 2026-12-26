<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\Order;
use App\Models\User;
use App\Notifications\EventNotice;
use App\Services\Mpesa;
use App\Services\Payments;
use App\Support\PhoneNumber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class DonationController extends Controller
{
    public function index()
    {
        return inertia('site/campaigns', [
            'campaigns' => Campaign::where('status', 'published')
                ->where('visibility', 'public')
                ->where(fn ($q) => $q->whereNull('deadline')->orWhereDate('deadline', '>=', today()))
                ->latest('approved_at')
                ->paginate(12)
                ->through(fn (Campaign $c) => [
                    'slug' => $c->slug,
                    'title' => $c->title,
                    'category' => $c->category,
                    'cover' => $c->cover_path ? "/storage/{$c->cover_path}" : null,
                    'raised' => $c->raised_cents / 100,
                    'goal' => $c->goal_cents ? $c->goal_cents / 100 : null,
                ]),
        ]);
    }

    public function show(Campaign $campaign)
    {
        // Closed campaigns stay public as a record.
        abort_unless(in_array($campaign->status, ['published', 'paused', 'closed']), 404);

        return Inertia::render('site/campaign', [
            'campaign' => [
                ...$campaign->only('title', 'slug', 'category', 'county', 'story', 'beneficiary_name', 'mode', 'amounts'),
                'organizer' => $campaign->organizer->name,
                'verified' => $campaign->organizer->kyc_level >= 1,
                'cover' => $campaign->cover_path ? "/storage/{$campaign->cover_path}" : null,
                'raised' => $campaign->raised_cents / 100,
                'goal' => $campaign->goal_cents ? $campaign->goal_cents / 100 : null,
                'donors' => $campaign->donors_count,
                'daysLeft' => $campaign->deadline ? max(0, (int) today()->diffInDays($campaign->deadline, false)) : null,
                'open' => $this->isOpen($campaign),
                'linkOnly' => $campaign->visibility === 'link',
            ],
            'recent' => Order::where('campaign_id', $campaign->id)
                ->where('status', 'paid')
                ->latest()
                ->take(10)
                ->get()
                ->map(fn (Order $o) => [
                    'id' => $o->id,
                    'name' => $o->anonymous ? 'Anonymous' : $o->name,
                    'amount' => $o->items[0]['amount'] / 100,
                    'message' => $o->message,
                    'when' => $o->created_at->diffForHumans(),
                ]),
            'updates' => DB::table('campaign_updates')
                ->where('campaign_id', $campaign->id)
                ->orderByDesc('id')
                ->get()
                ->map(fn ($u) => ['id' => $u->id, 'body' => $u->body, 'date' => date('j M Y', strtotime($u->created_at))]),
        ])->withViewData(['og' => [
            'title' => $campaign->title,
            'description' => Str::limit($campaign->story, 150),
            'image' => $campaign->cover_path ? url("storage/{$campaign->cover_path}") : null,
        ]]);
    }

    public function donate(Request $request, Campaign $campaign, Mpesa $mpesa, Payments $payments)
    {
        abort_unless($this->isOpen($campaign), 409);

        $request->merge(['phone' => PhoneNumber::normalize($request->input('phone'))]);
        $data = $request->validate([
            'phone' => ['required'],
            'name' => ['nullable', 'string', 'max:80'],
            'message' => ['nullable', 'string', 'max:200'],
            'email' => ['nullable', 'email', 'max:255'],
            'amount' => ['nullable', 'integer', 'min:10', 'max:250000'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'anonymous' => ['boolean'],
            'cover_fee' => ['boolean'],
            'wants_updates' => ['boolean'],
        ], ['phone.required' => 'Enter a valid Kenyan number.']);

        // The campaign decides the fixed amount, not the browser.
        $shillings = $campaign->mode === 'fixed'
            ? $campaign->amounts[0] * ($data['quantity'] ?? 1)
            : (int) ($data['amount'] ?? 0);

        if ($shillings < 10) {
            throw ValidationException::withMessages(['amount' => 'The minimum is KES 10.']);
        }

        $amount = $shillings * 100;
        $fee = (int) round($amount * 0.05);
        $covers = $request->boolean('cover_fee');
        $total = $covers ? (int) ceil(($amount + $fee) / 100) * 100 : $amount;

        if ($total > 25000000) {
            throw ValidationException::withMessages(['amount' => 'One payment cannot be more than KES 250,000.']);
        }

        if (! Cache::add("donate-stk:{$data['phone']}", true, 30)) {
            throw ValidationException::withMessages(['phone' => 'Wait 30 seconds before trying again.']);
        }

        $order = new Order([
            'reference' => Str::random(32),
            'name' => ($data['name'] ?? null) ?: 'Well-wisher',
            'phone' => $data['phone'],
            'email' => $data['email'] ?? null,
            'items' => [['amount' => $amount]],
            'total_cents' => $total,
            'commission_cents' => $covers ? $total - $amount : $fee,
            'status' => 'pending',
        ]);
        $order->forceFill([
            'campaign_id' => $campaign->id,
            'message' => $data['message'] ?? null,
            'anonymous' => $request->boolean('anonymous'),
            'wants_updates' => $request->boolean('wants_updates'),
        ])->save();

        try {
            $id = $mpesa->stkPush($order->phone, intdiv($total, 100), "FUND{$order->id}");
            $order->update(['checkout_request_id' => $id]);
        } catch (\Throwable $e) {
            report($e);
            $payments->release($order, 'failed');

            throw ValidationException::withMessages(['phone' => 'We could not reach M-Pesa. Please try again.']);
        }

        return redirect("/donations/{$order->reference}");
    }

    public function status(Order $order, Payments $payments)
    {
        abort_unless($order->campaign_id, 404);

        $payments->refresh($order);
        $order->refresh();

        return inertia('site/donation', [
            'order' => [
                'status' => $order->status,
                'total' => $order->total_cents / 100,
                'campaign' => $order->campaign->title,
                'slug' => $order->campaign->slug,
                'receipt' => $order->mpesa_receipt,
            ],
        ]);
    }

    public function report(Request $request, Campaign $campaign)
    {
        $data = $request->validate(['reason' => ['required', 'string', 'min:10', 'max:400']]);

        User::where('role', 'admin')->get()->each(fn ($admin) => rescue(fn () => $admin->notify(
            new EventNotice('Campaign reported', "{$campaign->title}: {$data['reason']}", "/fund/{$campaign->id}")
        )));

        return back()->with('success', 'Thank you. We will look into it.');
    }

    private function isOpen(Campaign $campaign): bool
    {
        return $campaign->status === 'published'
            && (! $campaign->deadline || $campaign->deadline->endOfDay()->isFuture());
    }
}
