<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\User;
use App\Notifications\EventNotice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class EventController extends Controller
{
    private const CATEGORIES = [
        'Concert',
        'Music',
        'Comedy',
        'Festival',
        'Arts & Theatre',
        'Conference',
        'School',
        'Church',
        'Sports',
        'Party',
        'Nightlife',
        'Food & Drink',
        'Wellness',
        'Training & Workshops',
        'Awards & Gala',
        'Other',
    ];

    public function index(Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';

        // Admin sees every event. Organizers see only their own.
        $query = Event::query()->when(! $isAdmin, fn($q) => $q->where('user_id', $user->id));

        $filters = $request->only('search', 'status', 'sort', 'direction');
        $search = trim((string) ($filters['search'] ?? ''));
        // Only these columns can be sorted, whatever the address bar says.
        $sort = ['title' => 'title', 'date' => 'starts_at', 'status' => 'status', 'sold' => 'sold_total'][$filters['sort'] ?? ''] ?? 'created_at';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        $events = (clone $query)
            ->with(['ticketTypes', 'organizer'])
            ->withSum('ticketTypes as sold_total', 'sold')
            ->when($search, fn($q) => $q->where(fn($q) => $q
                ->whereLike('title', "%{$search}%")
                ->orWhereLike('venue', "%{$search}%")
                ->when($isAdmin, fn($q) => $q->orWhereHas('organizer', fn($q) => $q->whereLike('name', "%{$search}%")))))
            ->when($filters['status'] ?? null, fn($q, $status) => $q->where('status', $status))
            ->orderBy($sort, $direction)
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn(Event $event) => [
                'id' => $event->id,
                'title' => $event->title,
                'venue' => $event->venue,
                'date' => $event->starts_at?->format('j M Y, g:i A'),
                'status' => $event->status,
                'canDelete' => $event->ticketTypes->sum('sold') === 0 && ($isAdmin || ! $event->approved_at),
                'visibility' => $event->visibility,
                'organizer' => $event->organizer->name,
                'sold' => $event->ticketTypes->sum('sold'),
                'quantity' => $event->ticketTypes->sum('quantity'),
                // Ticket value before commission. Orders will give exact figures later.
                'revenue' => $event->ticketTypes->sum(fn($t) => $t->sold * $t->price_cents) / 100,
            ]);

        return Inertia::render('tickets', [
            'events' => $events,
            'filters' => (object) $filters,
            'totals' => [
                'events' => (clone $query)->count(),
                'published' => (clone $query)->where('status', 'published')->count(),
            ],
            'isAdmin' => $isAdmin,
        ]);
    }

    public function create()
    {
        return Inertia::render('tickets/form', [
            'event' => null,
            'step' => 1,
            'categories' => self::CATEGORIES,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules(1));
        $data['slug'] = Str::slug($data['title']) . '-' . Str::lower(Str::random(6));

        $event = new Event($data);
        $event->user_id = $request->user()->id;
        $event->save();

        return redirect("/tickets/{$event->id}/edit?step=2")->with('success', 'Draft saved.');
    }

    // "View" opens the edit form until we build the View page.
    public function show(Event $event)
    {
        return redirect("/tickets/{$event->id}/edit");
    }

    public function edit(Request $request, Event $event)
    {
        $this->allow($request, $event);

        return Inertia::render('tickets/form', [
            'event' => [
                ...$event->only('id', 'title', 'category', 'description', 'visibility', 'venue', 'address', 'map_query'),
                'days' => $event->days()->orderBy('date')->get()->map(fn($d) => [
                    'date' => $d->date->format('Y-m-d'),
                    'capacity' => (string) $d->capacity,
                    'sold' => $d->sold,
                ]),
                'fee_mode' => $event->fee_mode,
                'status' => $event->status,
                'review_note' => $event->review_note,
                'problems' => $this->problems($event),
                'needsReview' => $this->needsReview($request->user(), $event),
                'canReview' => $request->user()->role === 'admin',
                'types' => $event->ticketTypes()->orderBy('id')->get()->map(fn($t) => [
                    ...$t->only('id', 'name', 'quantity', 'admits', 'max_per_order', 'benefits', 'sold'),
                    'price' => (string) ($t->price_cents / 100),
                ]),
                'poster' => $event->poster_path ? '/storage/' . $event->poster_path : null,
                'starts_at' => $event->starts_at?->format('Y-m-d\TH:i'),
                'ends_at' => $event->ends_at?->format('Y-m-d\TH:i'),
            ],
            'step' => max(1, min(5, $request->integer('step', 1))),
            'categories' => self::CATEGORIES,
        ]);
    }

    public function update(Request $request, Event $event)
    {
        $this->allow($request, $event);

        $step = $request->integer('step') === 2 ? 2 : 1;
        $data = $request->validate($this->rules($step));

        DB::transaction(function () use ($request, $event, $data, $step) {
            $event->update(collect($data)->except('by_day', 'days')->all());

            if ($step === 2) {
                $byDay = $request->boolean('by_day');
                $this->saveDays($event, $byDay ? ($data['days'] ?? []) : [], $byDay);
            }
        });

        return redirect("/tickets/{$event->id}/edit?step=" . ($step + 1))
            ->with('success', 'Draft saved.');
    }

    public function poster(Request $request, Event $event)
    {
        $this->allow($request, $event);

        $request->validate([
            'poster' => ['required', 'image', 'mimes:jpg,jpeg,png', 'max:2048', 'dimensions:width=1080,height=1350'],
        ]);

        $old = $event->poster_path;
        $event->update(['poster_path' => $request->file('poster')->store('posters', 'public')]);

        if ($old) {
            Storage::disk('public')->delete($old);
        }

        return redirect("/tickets/{$event->id}/edit?step=4")->with('success', 'Poster saved.');
    }

    public function types(Request $request, Event $event)
    {
        $this->allow($request, $event);

        $data = $request->validate([
            'fee_mode' => ['required', Rule::in(['absorb', 'pass'])],
            'types' => ['required', 'array', 'min:1', 'max:20'],
            'types.*.id' => ['nullable', 'integer'],
            'types.*.name' => ['required', 'string', 'max:40', 'distinct:ignore_case'],
            'types.*.price' => ['required', 'numeric', 'min:0', 'max:250000', 'decimal:0,2'],
            'types.*.quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'types.*.admits' => ['required', 'integer', 'min:1', 'max:100'],
            'types.*.max_per_order' => ['required', 'integer', 'min:1', 'max:100'],
            'types.*.benefits' => ['nullable', 'string', 'max:255'],
        ], [
            'types.required' => 'Add at least one ticket type.',
        ]);

        DB::transaction(function () use ($event, $data) {
            $existing = $event->ticketTypes()->lockForUpdate()->get()->keyBy('id');
            $kept = [];

            foreach ($data['types'] as $i => $row) {
                $type = $existing->get($row['id'] ?? 0) ?? $event->ticketTypes()->make();
                $price = (int) round($row['price'] * 100);

                if ($type->sold > 0 && $price !== (int) $type->price_cents) {
                    throw ValidationException::withMessages(["types.$i.price" => 'Tickets are sold. Add a new type instead.']);
                }

                if ($row['quantity'] < (int) $type->sold) {
                    throw ValidationException::withMessages(["types.$i.quantity" => "Already sold {$type->sold}."]);
                }

                $type->fill([
                    'name' => $row['name'],
                    'price_cents' => $price,
                    'quantity' => $row['quantity'],
                    'admits' => $row['admits'],
                    'max_per_order' => $row['max_per_order'],
                    'benefits' => $row['benefits'] ?? null,
                ])->save();

                $kept[] = $type->id;
            }

            // Removed types are deleted, unless someone has already bought one.
            $existing->whereNotIn('id', $kept)->where('sold', 0)->each->delete();

            $event->update(['fee_mode' => $data['fee_mode']]);
        });

        return redirect("/tickets/{$event->id}/edit?step=5")->with('success', 'Tickets saved.');
    }

    public function publish(Request $request, Event $event)
    {
        $this->allow($request, $event);

        abort_unless($event->status === 'draft', 409);

        if ($this->problems($event)) {
            throw ValidationException::withMessages(['publish' => 'The event is not complete yet.']);
        }

        if ($this->needsReview($request->user(), $event)) {
            $event->forceFill(['status' => 'pending_review', 'review_note' => null])->save();

            User::where('role', 'admin')->get()->each(fn($admin) => rescue(fn() => $admin->notify(
                new EventNotice('Event to review', "{$event->title} is waiting for approval.", "/tickets/{$event->id}/edit?step=5")
            )));

            return back()->with('success', 'Submitted for approval.');
        }

        $event->forceFill(['status' => 'published', 'approved_at' => now(), 'review_note' => null])->save();

        return back()->with('success', 'Your event is published.');
    }

    public function approve(Event $event)
    {
        abort_unless($event->status === 'pending_review', 409);

        if ($this->problems($event)) {
            return back()->with('error', 'This event is incomplete or its date has passed. Send it back.');
        }

        $event->forceFill(['status' => 'published', 'approved_at' => now(), 'review_note' => null])->save();
        $this->tellOrganizer($event, 'Event approved', "{$event->title} is now published.");

        return back()->with('success', 'Event approved.');
    }

    public function reject(Request $request, Event $event)
    {
        abort_unless(in_array($event->status, ['pending_review', 'published', 'paused']), 409);

        $data = $request->validate(['note' => ['required', 'string', 'max:500']]);

        $event->forceFill(['status' => 'draft', 'review_note' => $data['note']])->save();
        $this->tellOrganizer($event, 'Event needs changes', "{$event->title}: {$data['note']}");

        return back()->with('success', 'Sent back to the organizer.');
    }

    public function pause(Event $event)
    {
        abort_unless($event->status === 'published', 409);

        $event->forceFill(['status' => 'paused'])->save();
        $this->tellOrganizer($event, 'Event paused', "{$event->title} has been paused by ELPO PAY.");

        return back()->with('success', 'Event paused.');
    }

    public function resume(Event $event)
    {
        abort_unless($event->status === 'paused', 409);

        $event->forceFill(['status' => 'published'])->save();
        $this->tellOrganizer($event, 'Event resumed', "{$event->title} is published again.");

        return back()->with('success', 'Event resumed.');
    }

    public function destroy(Request $request, Event $event)
    {
        $this->allow($request, $event);

        $isAdmin = $request->user()->role === 'admin';

        if ($event->ticketTypes()->where('sold', '>', 0)->exists()) {
            return back()->with('error', 'Tickets have been sold, so this event cannot be deleted.');
        }

        if (! $isAdmin && $event->approved_at) {
            return back()->with('error', 'A published event cannot be deleted.');
        }

        $event->delete(); // hidden, but kept in the database

        if ($isAdmin && $event->user_id !== $request->user()->id) {
            $this->tellOrganizer($event, 'Event deleted', "{$event->title} was removed by ELPO PAY.", '/tickets');
        }

        return redirect('/tickets')->with('success', 'Event deleted.');
    }

    // Bell and email. A failed email must not stop the action.
    private function tellOrganizer(Event $event, string $title, string $message, ?string $path = null): void
    {
        rescue(fn() => $event->organizer->notify(
            new EventNotice($title, $message, $path ?? "/tickets/{$event->id}/edit?step=5")
        ));
    }

    // What is still missing before the event can go live.
    private function problems(Event $event): array
    {
        $link = fn(int $step) => "/tickets/{$event->id}/edit?step={$step}";
        $owner = $event->organizer;
        $checks = [
            [! $event->category || ! $event->description, 'Complete the basics', $link(1)],
            [! $event->starts_at || $event->starts_at->isPast() || ! $event->venue, 'Set a future date and a venue', $link(2)],
            [! $event->poster_path, 'Upload a poster', $link(3)],
            [! $event->ticketTypes()->exists(), 'Add a ticket type', $link(4)],
            [$owner->role !== 'admin' && $owner->kyc_level < 1, 'Organizer must verify their identity', '/profile'],
        ];

        return collect($checks)
            ->filter(fn($check) => $check[0])
            ->map(fn($check) => ['text' => $check[1], 'link' => $check[2]])
            ->values()
            ->all();
    }

    // An organizer's events are reviewed until one has been approved.
    // Every organizer event is approved by an admin before it goes live.
    private function needsReview(User $user, Event $event): bool
    {
        return $user->role !== 'admin';
    }

    private function saveDays(Event $event, array $rows, bool $byDay): void
    {
        $fail = fn(string $key, string $message) => throw ValidationException::withMessages([$key => $message]);
        $existing = $event->days()->lockForUpdate()->get()->keyBy(fn($d) => $d->date->format('Y-m-d'));

        if ($byDay && ! $rows) {
            $fail('days', 'Add the dates and their limits.');
        }

        foreach ($rows as $i => $row) {
            if ($row['date'] < $event->starts_at->format('Y-m-d') || $row['date'] > $event->ends_at->format('Y-m-d')) {
                $fail("days.$i.date", 'This date is outside the event.');
            }

            $day = $existing->get($row['date']) ?? $event->days()->make(['date' => $row['date']]);

            if ($row['capacity'] < (int) $day->sold) {
                $fail("days.$i.capacity", "Already sold {$day->sold}.");
            }

            $day->capacity = $row['capacity'];
            $day->save();
        }

        foreach ($existing->except(array_column($rows, 'date')) as $day) {
            if ($day->sold > 0) {
                $fail('days', 'A day with sold tickets cannot be removed.');
            }

            $day->delete();
        }
    }

    // Only the owner of the event, or an admin, may open or change it.
    private function allow(Request $request, Event $event): void
    {
        $user = $request->user();

        abort_unless($user->role === 'admin' || $event->user_id === $user->id, 403);
    }

    private function rules(int $step): array
    {
        return $step === 1
            ? [
                'title' => ['required', 'string', 'max:120'],
                'category' => ['required', Rule::in(self::CATEGORIES)],
                'description' => ['required', 'string', 'max:5000'],
                'visibility' => ['required', Rule::in(['public', 'link'])],
            ]
            : [
                'starts_at' => ['required', 'date', 'after:now'],
                'ends_at' => ['required', 'date', 'after:starts_at'],
                'venue' => ['required', 'string', 'max:255'],
                'address' => ['nullable', 'string', 'max:255'],
                'map_query' => ['nullable', 'string', 'max:200'],
                'by_day' => ['boolean'],
                'days' => ['nullable', 'array', 'max:31'],
                'days.*.date' => ['required', 'date_format:Y-m-d', 'distinct'],
                'days.*.capacity' => ['required', 'integer', 'min:1', 'max:1000000'],
            ];
    }
}
