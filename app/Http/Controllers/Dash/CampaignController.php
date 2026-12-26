<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\Order;
use App\Models\User;
use App\Notifications\EventNotice;
use App\Support\PhoneNumber;
use App\Support\Sms;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CampaignController extends Controller
{
    private const CATEGORIES = ['Medical', 'Education', 'Bereavement', 'Community', 'Church / Faith', 'Business', 'Emergency', 'Sports', 'Other'];

    public function index(Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $filters = $request->only('search', 'status', 'sort', 'direction');
        $search = trim((string) ($filters['search'] ?? ''));
        $sort = ['title' => 'title', 'raised' => 'raised_cents', 'deadline' => 'deadline', 'status' => 'status'][$filters['sort'] ?? ''] ?? 'created_at';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        $query = Campaign::query()->when(! $isAdmin, fn ($q) => $q->where('user_id', $user->id));

        $campaigns = (clone $query)
            ->with('organizer')
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('title', "%{$search}%")
                ->orWhereLike('beneficiary_name', "%{$search}%")
                ->when($isAdmin, fn ($q) => $q->orWhereHas('organizer', fn ($q) => $q->whereLike('name', "%{$search}%")))))
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->orderBy($sort, $direction)
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Campaign $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'organizer' => $c->organizer->name,
                'category' => $c->category,
                'raised' => $c->raised_cents / 100,
                'goal' => $c->goal_cents ? $c->goal_cents / 100 : null,
                'donors' => $c->donors_count,
                'deadline' => $c->deadline?->format('j M Y'),
                'status' => $c->status,
                'canDelete' => $c->raised_cents == 0 && ($isAdmin || ! $c->approved_at),
            ]);

        return Inertia::render('fund', [
            'campaigns' => $campaigns,
            'filters' => (object) $filters,
            'totals' => [
                'count' => (clone $query)->count(),
                'raised' => (clone $query)->sum('raised_cents') / 100,
                'donors' => (int) (clone $query)->sum('donors_count'),
            ],
            'isAdmin' => $isAdmin,
        ]);
    }

    public function create(Request $request)
    {
        return $this->form($request, null);
    }

    public function edit(Request $request, Campaign $campaign)
    {
        $this->allowChange($request, $campaign);

        return $this->form($request, $campaign);
    }

    public function store(Request $request)
    {
        $campaign = new Campaign();
        $campaign->user_id = $request->user()->id;
        $this->save($request, $campaign);

        return redirect("/fund/{$campaign->id}")->with('success', 'Draft saved. Check it, then publish.');
    }

    public function update(Request $request, Campaign $campaign)
    {
        $this->allowChange($request, $campaign);
        $this->save($request, $campaign);

        return redirect("/fund/{$campaign->id}")->with('success', 'Campaign updated.');
    }

    public function show(Request $request, Campaign $campaign)
    {
        $this->allow($request, $campaign);
        $user = $request->user();
        $filters = $request->only('search', 'sort', 'direction');
        $search = trim((string) ($filters['search'] ?? ''));
        $sort = ['name' => 'name', 'amount' => 'total_cents'][$filters['sort'] ?? ''] ?? 'created_at';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        return Inertia::render('fund/view', [
            'filters' => (object) $filters,
            'donations' => Order::where('campaign_id', $campaign->id)
                ->where('status', 'paid')
                ->when($search, fn ($q) => $q->where(fn ($q) => $q
                    ->whereLike('name', "%{$search}%")
                    ->orWhereLike('mpesa_receipt', "%{$search}%")))
                ->orderBy($sort, $direction)
                ->paginate(15)
                ->withQueryString()
                ->through(fn (Order $o) => [
                    'id' => $o->id,
                    'name' => $o->name . ($o->anonymous ? ' (anonymous to public)' : ''),
                    'phone' => substr($o->phone, 0, 6) . '***' . substr($o->phone, -3),
                    'amount' => $o->items[0]['amount'] / 100,
                    'message' => $o->message,
                    'date' => $o->created_at->format('j M, g:i A'),
                ]),
            'updates' => DB::table('campaign_updates')->where('campaign_id', $campaign->id)->orderByDesc('id')->get(['id', 'body']),
            'campaign' => [
                ...$campaign->only('id', 'title', 'category', 'story', 'beneficiary_name', 'county', 'status', 'review_note', 'mode', 'amounts'),
                'cover' => $campaign->cover_path ? "/storage/{$campaign->cover_path}" : null,
                'goal' => $campaign->goal_cents ? $campaign->goal_cents / 100 : null,
                'raised' => $campaign->raised_cents / 100,
                'donors' => $campaign->donors_count,
                'deadline' => $campaign->deadline?->format('j M Y'),
                'link' => config('app.url') . "/campaigns/{$campaign->slug}",
                'documents' => collect($campaign->documents)->pluck('name'),
            ],
            'problems' => $this->problems($campaign),
            'needsReview' => $this->needsReview($user, $campaign),
            'canEdit' => $user->role === 'admin' || $campaign->status === 'draft',
            'isAdmin' => $user->role === 'admin',
        ]);
    }

    public function addUpdate(Request $request, Campaign $campaign)
    {
        $this->allow($request, $campaign);
        abort_unless(in_array($campaign->status, ['published', 'closed']), 409);

        $data = $request->validate(['body' => ['required', 'string', 'max:2000']]);

        DB::table('campaign_updates')->insert([
            'campaign_id' => $campaign->id,
            'body' => $data['body'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Tell donors who asked for updates, once each, after the page has responded.
        defer(function () use ($campaign) {
            $donors = Order::where('campaign_id', $campaign->id)
                ->where('status', 'paid')
                ->where('wants_updates', true)
                ->get()
                ->unique('phone');
            $url = config('app.url') . "/campaigns/{$campaign->slug}";

            foreach ($donors as $donor) {
                rescue(fn () => Sms::send($donor->phone, "New update on {$campaign->title}: {$url}"));

                if ($donor->email) {
                    rescue(fn () => Mail::send('emails.notice', [
                        'heading' => 'Campaign update',
                        'name' => $donor->name,
                        'body' => "There is a new update on {$campaign->title}.",
                        'url' => $url,
                    ], fn ($message) => $message->to($donor->email)->subject("Update: {$campaign->title}")));
                }
            }
        });

        return back()->with('success', 'Update posted.');
    }

    // Supporting documents are private: admin only.
    public function document(Campaign $campaign, int $index)
    {
        $file = $campaign->documents[$index] ?? abort(404);

        return Storage::disk('local')->download($file['path'], $file['name']);
    }

    public function publish(Request $request, Campaign $campaign)
    {
        $this->allow($request, $campaign);
        abort_unless($campaign->status === 'draft', 409);

        if ($this->problems($campaign)) {
            return back()->with('error', 'The campaign is not complete yet.');
        }

        if ($this->needsReview($request->user(), $campaign)) {
            $campaign->forceFill(['status' => 'pending_review', 'review_note' => null])->save();

            User::where('role', 'admin')->get()->each(fn ($admin) => rescue(fn () => $admin->notify(
                new EventNotice('Campaign to review', "{$campaign->title} is waiting for approval.", "/fund/{$campaign->id}")
            )));

            return back()->with('success', 'Submitted for approval.');
        }

        $campaign->forceFill(['status' => 'published', 'approved_at' => now(), 'review_note' => null])->save();

        return back()->with('success', 'Your campaign is published.');
    }

    public function approve(Campaign $campaign)
    {
        abort_unless($campaign->status === 'pending_review', 409);

        if ($this->problems($campaign)) {
            return back()->with('error', 'This campaign is incomplete. Send it back.');
        }

        return $this->move($campaign, ['status' => 'published', 'approved_at' => now()], 'Campaign approved', 'is now published.');
    }

    public function reject(Request $request, Campaign $campaign)
    {
        abort_unless(in_array($campaign->status, ['pending_review', 'published', 'paused']), 409);
        $data = $request->validate(['note' => ['required', 'string', 'max:500']]);

        return $this->move($campaign, ['status' => 'draft', 'review_note' => $data['note']], 'Campaign needs changes', "was sent back: {$data['note']}");
    }

    // Pausing also holds the money back.
    public function pause(Campaign $campaign)
    {
        abort_unless($campaign->status === 'published', 409);

        return $this->move($campaign, ['status' => 'paused'], 'Campaign paused', 'has been paused by ELPO Pay.');
    }

    public function resume(Campaign $campaign)
    {
        abort_unless($campaign->status === 'paused', 409);

        return $this->move($campaign, ['status' => 'published'], 'Campaign resumed', 'is published again.');
    }

    public function close(Request $request, Campaign $campaign)
    {
        $this->allow($request, $campaign);
        abort_unless($campaign->status === 'published', 409);

        return $this->move($campaign, ['status' => 'closed'], 'Campaign closed', 'no longer accepts donations.');
    }

    public function destroy(Request $request, Campaign $campaign)
    {
        $this->allow($request, $campaign);
        $isAdmin = $request->user()->role === 'admin';

        if ($campaign->raised_cents > 0 || (! $isAdmin && $campaign->approved_at)) {
            return back()->with('error', 'This campaign cannot be deleted.');
        }

        $campaign->delete();

        if ($isAdmin && $campaign->user_id !== $request->user()->id) {
            rescue(fn () => $campaign->organizer->notify(
                new EventNotice('Campaign deleted', "{$campaign->title} was removed by ELPO Pay.", '/fund')
            ));
        }

        return redirect('/fund')->with('success', 'Campaign deleted.');
    }

    private function move(Campaign $campaign, array $changes, string $title, string $message)
    {
        $campaign->forceFill($changes)->save();

        rescue(fn () => $campaign->organizer->notify(
            new EventNotice($title, "{$campaign->title} {$message}", "/fund/{$campaign->id}")
        ));

        return back()->with('success', "{$title}.");
    }

    private function form(Request $request, ?Campaign $campaign)
    {
        return Inertia::render('fund/form', [
            'categories' => self::CATEGORIES,
            'campaign' => $campaign ? [
                ...$campaign->only('id', 'title', 'category', 'story', 'beneficiary_type', 'beneficiary_name', 'county', 'contact_phone', 'mode', 'visibility'),
                'goal' => $campaign->goal_cents ? (string) ($campaign->goal_cents / 100) : '',
                'deadline' => $campaign->deadline?->format('Y-m-d') ?? '',
                'amounts' => implode(', ', $campaign->amounts ?? []),
            ] : null,
        ]);
    }

    private function save(Request $request, Campaign $campaign): void
    {
        $request->merge([
            'contact_phone' => PhoneNumber::normalize($request->input('contact_phone')),
            'amounts' => array_values(array_filter(array_map('trim', explode(',', (string) $request->input('amounts'))))),
        ]);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'story' => ['required', 'string', 'min:50', 'max:10000'],
            'beneficiary_type' => ['required', Rule::in(['myself', 'someone', 'organization'])],
            'beneficiary_name' => ['required', 'string', 'max:120'],
            'county' => ['required', 'string', 'max:40'],
            'contact_phone' => ['required'],
            'goal' => ['nullable', 'integer', 'min:100', 'max:100000000'],
            'deadline' => ['nullable', 'date', 'after:today', 'before_or_equal:+12 months'],
            'mode' => ['required', Rule::in(['suggested', 'open', 'fixed'])],
            'amounts' => ['array', 'required_unless:mode,open', 'max:' . ($request->input('mode') === 'fixed' ? 1 : 4)],
            'amounts.*' => ['integer', 'min:10', 'max:250000'],
            'visibility' => ['required', Rule::in(['public', 'link'])],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
            'documents' => ['nullable', 'array', 'max:3'],
            'documents.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:4096'],
        ], [
            'contact_phone.required' => 'Enter a valid Kenyan number.',
            'amounts.required_unless' => 'Enter the amount.',
            'amounts.max' => 'Fixed takes one amount. Suggested takes up to four.',
        ]);

        $campaign->fill([
            ...collect($data)->except('goal', 'cover', 'documents', 'amounts')->all(),
            'goal_cents' => isset($data['goal']) ? $data['goal'] * 100 : null,
            'deadline' => $data['deadline'] ?? null,
            'amounts' => $data['mode'] === 'open' ? null : array_map('intval', $data['amounts']),
        ]);
        $campaign->slug ??= Str::slug($data['title']) . '-' . Str::lower(Str::random(6));

        if ($request->hasFile('cover')) {
            $old = $campaign->cover_path;
            $campaign->cover_path = $request->file('cover')->store('covers', 'public');

            if ($old) {
                Storage::disk('public')->delete($old);
            }
        }

        // New documents replace the old set.
        if ($request->hasFile('documents')) {
            Storage::disk('local')->delete(collect($campaign->documents)->pluck('path')->all());
            $campaign->documents = collect($request->file('documents'))->map(fn ($file) => [
                'name' => $file->getClientOriginalName(),
                'path' => $file->store('campaign-documents', 'local'), // not publicly reachable
            ])->values()->all();
        }

        $campaign->save();
    }

    private function allow(Request $request, Campaign $campaign): void
    {
        $user = $request->user();

        abort_unless($user->role === 'admin' || $campaign->user_id === $user->id, 403);
    }

    private function allowChange(Request $request, Campaign $campaign): void
    {
        $this->allow($request, $campaign);
        abort_unless($request->user()->role === 'admin' || $campaign->status === 'draft', 409);
    }

    private function problems(Campaign $campaign): array
    {
        $owner = $campaign->organizer;

        return array_values(array_filter([
            $campaign->cover_path ? null : 'Add a cover picture.',
            $campaign->deadline?->isPast() ? 'Set a deadline in the future.' : null,
            $owner->role !== 'admin' && $owner->kyc_level < 1 ? 'The organizer must verify their identity on the profile page.' : null,
        ]));
    }

    private function needsReview(User $user, Campaign $campaign): bool
    {
        if ($user->role === 'admin') {
            return false;
        }

        return $campaign->review_note
            || ! Campaign::withTrashed()->where('user_id', $campaign->user_id)->whereNotNull('approved_at')->exists();
    }
}
