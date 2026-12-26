<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\Contest;
use App\Models\Order;
use App\Notifications\EventNotice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ResultsController extends Controller
{
    public function show(Request $request, Contest $contest)
    {
        $this->allow($request, $contest);

        $filters = $request->only('search', 'type', 'sort', 'direction');
        $search = trim((string) ($filters['search'] ?? ''));
        $sort = ['nominee' => 'nominees.name', 'votes' => 'votes.quantity'][$filters['sort'] ?? ''] ?? 'votes.id';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        $log = DB::table('votes')
            ->join('nominees', 'nominees.id', '=', 'votes.nominee_id')
            ->where('votes.contest_id', $contest->id)
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('nominees.name', "%{$search}%")
                ->orWhereLike('nominees.code', "%{$search}%")
                ->orWhereLike('votes.phone', "%{$search}")))
            ->when(($filters['type'] ?? '') === 'free', fn ($q) => $q->whereNull('votes.order_id'))
            ->when(($filters['type'] ?? '') === 'paid', fn ($q) => $q->whereNotNull('votes.order_id'))
            ->when(($filters['type'] ?? '') === 'voided', fn ($q) => $q->whereNotNull('votes.voided_at'))
            ->orderBy($sort, $direction)
            ->orderByDesc('votes.id')
            ->select('votes.*', 'nominees.name as nominee', 'nominees.code')
            ->paginate(20)
            ->withQueryString()
            ->through(fn ($v) => [
                'id' => $v->id,
                'nominee' => "{$v->nominee} ({$v->code})",
                'phone' => substr($v->phone, 0, 6) . '***' . substr($v->phone, -3),
                'type' => $v->order_id ? 'Paid' : 'Free',
                'quantity' => $v->quantity,
                'date' => date('j M, g:i A', strtotime($v->created_at)),
                'voided' => $v->voided_at ? $v->void_reason : null,
            ]);

        return Inertia::render('vote/results', [
            'contest' => [
                ...$contest->only('id', 'title'),
                'finalized' => $contest->finalized_at !== null,
                'closed' => $this->closed($contest),
            ],
            'categories' => $contest->final_results ?? $this->leaderboard($contest),
            'log' => $log,
            'filters' => (object) $filters,
            'isAdmin' => $request->user()->role === 'admin',
        ]);
    }

    public function void(Request $request, Contest $contest, int $vote)
    {
        abort_if($contest->finalized_at, 409);
        $data = $request->validate(['reason' => ['required', 'string', 'max:255']]);

        DB::transaction(function () use ($request, $contest, $vote, $data) {
            $row = DB::table('votes')->where('contest_id', $contest->id)->where('id', $vote)->lockForUpdate()->first();
            abort_unless($row && ! $row->voided_at, 409);

            DB::table('votes')->where('id', $row->id)->update([
                'voided_at' => now(),
                'voided_by' => $request->user()->id,
                'void_reason' => $data['reason'],
            ]);
            DB::table('nominees')->where('id', $row->nominee_id)->decrement('votes_count', $row->quantity);
        });

        rescue(fn () => $contest->organizer->notify(new EventNotice(
            'Votes removed',
            "Votes were removed from {$contest->title}: {$data['reason']}",
            "/vote/{$contest->id}/results",
        )));

        return back()->with('success', 'Vote voided.');
    }

    public function finalize(Request $request, Contest $contest)
    {
        $this->allow($request, $contest);
        abort_unless($contest->status === 'published' && ! $contest->finalized_at && $this->closed($contest), 409);

        if (Order::where('contest_id', $contest->id)->where('status', 'pending')->exists()) {
            return back()->with('error', 'Some payments are still being confirmed. Try again in a few minutes.');
        }

        $contest->forceFill(['final_results' => $this->leaderboard($contest), 'finalized_at' => now()])->save();

        rescue(fn () => $contest->organizer->notify(new EventNotice(
            'Final results published',
            "The results of {$contest->title} are now final.",
            "/vote/{$contest->id}/results",
        )));

        return back()->with('success', 'Final results published.');
    }

    public function export(Request $request, Contest $contest)
    {
        $this->allow($request, $contest);
        $categories = $contest->final_results ?? $this->leaderboard($contest);

        return response()->streamDownload(function () use ($categories) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Category', 'Rank', 'Nominee', 'Code', 'Votes']);

            // Stops spreadsheet programs running a name as a formula.
            $safe = fn ($value) => preg_match('/^[=+\-@]/', (string) $value) ? "'" . $value : $value;

            foreach ($categories as $category) {
                foreach ($category['nominees'] as $n) {
                    fputcsv($file, [$safe($category['name']), $n['rank'], $safe($n['name']), $n['code'], $n['votes']]);
                }
            }

            fclose($file);
        }, "results-{$contest->slug}.csv");
    }

    // Nominees of each category, highest first. Equal votes share a rank.
    private function leaderboard(Contest $contest): array
    {
        return $contest->categories()->with('nominees')->orderBy('id')->get()->map(function ($category) {
            $all = $category->nominees->sortBy([['votes_count', 'desc'], ['id', 'asc']])->values();

            return [
                'id' => $category->id,
                'name' => $category->name,
                'nominees' => $all->map(fn ($n) => [
                    ...$n->only('id', 'name', 'bio', 'code'),
                    'photo' => $n->photo_path ? "/storage/{$n->photo_path}" : null,
                    'votes' => (int) $n->votes_count,
                    'rank' => $all->where('votes_count', '>', $n->votes_count)->count() + 1,
                ])->all(),
            ];
        })->all();
    }

    private function closed(Contest $contest): bool
    {
        return $contest->ends_at->copy()->addMinutes(2)->isPast();
    }

    private function allow(Request $request, Contest $contest): void
    {
        $user = $request->user();

        abort_unless($user->role === 'admin' || $contest->user_id === $user->id, 403);
    }
}
