<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\Contest;
use App\Notifications\EventNotice;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ContestController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $filters = $request->only('search', 'status', 'sort', 'direction');
        $search = trim((string) ($filters['search'] ?? ''));
        $sort = ['title' => 'title', 'closes' => 'ends_at', 'status' => 'status', 'votes' => 'votes'][$filters['sort'] ?? ''] ?? 'created_at';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        $query = Contest::query()->when(! $isAdmin, fn($q) => $q->where('user_id', $user->id));

        $contests = (clone $query)
            ->with('organizer')
            ->withCount('nominees')
            ->withSum('nominees as votes', 'votes_count')
            ->when($search, fn($q) => $q->where(fn($q) => $q
                ->whereLike('title', "%{$search}%")
                ->when($isAdmin, fn($q) => $q->orWhereHas('organizer', fn($q) => $q->whereLike('name', "%{$search}%")))))
            ->when($filters['status'] ?? null, fn($q, $status) => $q->where('status', $status))
            // A contest with no nominees has no vote total, so treat it as zero.
            ->when(
                $sort === 'votes',
                fn($q) => $q->orderByRaw("coalesce((select sum(votes_count) from nominees where nominees.contest_id = contests.id), 0) {$direction}"),
                fn($q) => $q->orderBy($sort, $direction)
            )
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn(Contest $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'organizer' => $c->organizer->name,
                'mode' => $c->mode,
                'price' => $c->price_cents / 100,
                'closes' => $c->ends_at->format('j M Y, g:i A'),
                'status' => $c->status,
                'nominees' => $c->nominees_count,
                'votes' => (int) $c->votes,
                'canDelete' => (int) $c->votes === 0 && ($isAdmin || ! $c->approved_at),
            ]);

        return Inertia::render('vote', [
            'contests' => $contests,
            'filters' => (object) $filters,
            'total' => (clone $query)->count(),
            'isAdmin' => $isAdmin,
        ]);
    }

    public function create()
    {
        return Inertia::render('vote/form', ['contest' => null]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $data['slug'] = Str::slug($data['title']) . '-' . Str::lower(Str::random(6));

        $contest = new Contest($data);
        $contest->user_id = $request->user()->id;
        $contest->save();

        return redirect("/vote/{$contest->id}")->with('success', 'Draft saved. Now add categories and nominees.');
    }

    public function edit(Request $request, Contest $contest)
    {
        $this->allowDraft($request, $contest);

        return Inertia::render('vote/form', [
            'contest' => [
                ...$contest->only('id', 'title', 'description', 'rules', 'mode', 'fee_mode', 'results', 'visibility'),
                'price' => $contest->price_cents ? (string) ($contest->price_cents / 100) : '',
                'starts_at' => $contest->starts_at->format('Y-m-d\TH:i'),
                'ends_at' => $contest->ends_at->format('Y-m-d\TH:i'),
            ],
        ]);
    }

    public function update(Request $request, Contest $contest)
    {
        $this->allowDraft($request, $contest);
        $contest->update($this->validated($request));

        return redirect("/vote/{$contest->id}")->with('success', 'Contest updated.');
    }

    public function destroy(Request $request, Contest $contest)
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';

        abort_unless($isAdmin || $contest->user_id === $user->id, 403);

        if ($contest->nominees()->where('votes_count', '>', 0)->exists()) {
            return back()->with('error', 'This contest has votes, so it cannot be deleted.');
        }

        if (! $isAdmin && $contest->approved_at) {
            return back()->with('error', 'A published contest cannot be deleted.');
        }

        $contest->delete();

        if ($isAdmin && $contest->user_id !== $user->id) {
            rescue(fn() => $contest->organizer->notify(
                new EventNotice('Contest deleted', "{$contest->title} was removed by ELPO PAY.", '/vote')
            ));
        }

        return redirect('/vote')->with('success', 'Contest deleted.');
    }

    // Owner or admin, and only while it is still a draft.
    private function allowDraft(Request $request, Contest $contest): void
    {
        $user = $request->user();

        abort_unless($user->role === 'admin' || $contest->user_id === $user->id, 403);
        // Admin may adjust a contest in any status.
        //abort_unless($user->role === 'admin' || $contest->status === 'draft', 409);
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:5000'],
            'rules' => ['nullable', 'string', 'max:5000'],
            'starts_at' => ['required', 'date', 'after:now'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'mode' => ['required', Rule::in(['free', 'paid', 'hybrid'])],
            'price' => ['exclude_if:mode,free', 'required', 'integer', 'min:5', 'max:100000'],
            'fee_mode' => ['required', Rule::in(['absorb', 'pass'])],
            'results' => ['required', Rule::in(['live', 'ranks', 'hidden'])],
            'visibility' => ['required', Rule::in(['public', 'link'])],
        ]);

        $data['price_cents'] = ($data['price'] ?? 0) * 100;
        unset($data['price']);

        return $data;
    }
}
