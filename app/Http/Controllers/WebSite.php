<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class WebSite extends Controller
{
    public function index()
    {
        return inertia('site/home', [
            'upcoming' => $this->upcoming()->take(6)->get()->map(fn ($e) => $this->card($e)),
        ]);
    }

    public function events(Request $request)
    {
        $search = trim((string) $request->query('search'));
        $category = (string) $request->query('category');

        $events = $this->upcoming()
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('title', "%{$search}%")
                ->orWhereLike('venue', "%{$search}%")))
            ->when($category, fn ($q) => $q->where('category', $category))
            ->paginate(12)
            ->withQueryString()
            ->through(fn ($e) => $this->card($e));

        return inertia('site/events', [
            'events' => $events,
            'filters' => ['search' => $search, 'category' => $category],
            'categories' => $this->upcoming()->reorder()->whereNotNull('category')->distinct()->pluck('category'),
        ]);
    }

    public function event(Event $event)
    {
        // Drafts and events waiting for review stay private.
        abort_unless(in_array($event->status, ['published', 'paused']), 404);

        $onSale = $event->status === 'published' && ($event->ends_at ?? $event->starts_at)->isFuture();

        return Inertia::render('site/event', [
            'event' => [
                ...$this->card($event->load('ticketTypes')),
                'description' => $event->description,
                'address' => $event->address,
                'ends' => $event->ends_at?->format('D, j M Y, g:i A'),
                'organizer' => $event->organizer->name,
                'feeMode' => $event->fee_mode,
                'onSale' => $onSale,
                'linkOnly' => $event->visibility === 'link',
                'types' => $event->ticketTypes->sortBy('id')->values()->map(fn ($t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'price' => $t->price_cents / 100,
                    'benefits' => $t->benefits,
                    'admits' => $t->admits,
                    'max' => max(0, min($t->max_per_order, $t->quantity - $t->sold)),
                ]),
            ],
        ])->withViewData(['og' => [
            // For WhatsApp and Facebook previews.
            'title' => $event->title,
            'description' => Str::limit((string) $event->description, 150),
            'image' => $event->poster_path ? url('storage/' . $event->poster_path) : null,
        ]]);
    }

    public function terms()
    {
        return inertia('legal', ['type' => 'terms']);
    }

    public function privacy()
    {
        return inertia('legal', ['type' => 'privacy']);
    }

    // Public, published events that have not finished, soonest first.
    private function upcoming()
    {
        return Event::query()
            ->with('ticketTypes')
            ->where('status', 'published')
            ->where('visibility', 'public')
            ->where('ends_at', '>', now())
            ->orderBy('starts_at');
    }

    private function card(Event $event): array
    {
        $lowest = $event->ticketTypes->min('price_cents');

        return [
            'title' => $event->title,
            'slug' => $event->slug,
            'category' => $event->category,
            'venue' => $event->venue,
            'starts' => $event->starts_at?->format('D, j M Y, g:i A'),
            'poster' => $event->poster_path ? '/storage/' . $event->poster_path : null,
            'from' => $lowest === null ? null : $lowest / 100,
        ];
    }
}
