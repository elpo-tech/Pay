<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';

        $start = now()->startOfMonth();
        $last = $start->copy()->subMonth();
        $months = collect(range(11, 0))->map(fn ($i) => $start->copy()->subMonths($i));

        // Organizers earn the price minus commission. Admin earns the commission.
        $earned = $isAdmin ? 'orders.commission_cents' : 'orders.total_cents - orders.commission_cents';
        $product = "case when orders.campaign_id is not null then 'fund' when orders.contest_id is not null then 'vote' else 'tickets' end";

        $rows = $this->orders($user)
            ->where('orders.created_at', '>=', $months->first())
            ->selectRaw("to_char(orders.created_at, 'YYYY-MM') as month, {$product} as product, sum(orders.total_cents) as sales, sum({$earned}) as earned")
            ->groupByRaw('1, 2')
            ->get();

        $monthly = fn (string $column, ?string $only = null) => $months->map(fn ($m) => $rows
            ->where('month', $m->format('Y-m'))
            ->when($only, fn ($c) => $c->where('product', $only))
            ->sum($column) / 100)->values();

        $thisEarned = (float) $rows->where('month', $start->format('Y-m'))->sum('earned') / 100;
        $lastEarned = (float) $rows->where('month', $last->format('Y-m'))->sum('earned') / 100;
        $donations = $monthly('sales', 'fund');

        $tickets = fn () => DB::table('tickets')
            ->join('events', 'events.id', '=', 'tickets.event_id')
            ->when(! $isAdmin, fn ($q) => $q->where('events.user_id', $user->id));
        $votes = fn () => DB::table('votes')
            ->join('contests', 'contests.id', '=', 'votes.contest_id')
            ->whereNull('votes.voided_at')
            ->when(! $isAdmin, fn ($q) => $q->where('contests.user_id', $user->id));

        $card = fn (float $now, float $before) => [
            'value' => $now,
            // No percentage when there is nothing to compare with.
            'change' => $before > 0 ? round(($now - $before) / $before * 100, 1) : null,
        ];

        return Inertia::render('main/dashboard/home', [
            'isAdmin' => $isAdmin,
            'cards' => [
                'earnings' => $card($thisEarned, $lastEarned),
                'tickets' => $card(
                    $tickets()->where('tickets.created_at', '>=', $start)->count(),
                    $tickets()->where('tickets.created_at', '>=', $last)->where('tickets.created_at', '<', $start)->count(),
                ),
                'votes' => $card(
                    (float) $votes()->where('votes.created_at', '>=', $start)->sum('quantity'),
                    (float) $votes()->where('votes.created_at', '>=', $last)->where('votes.created_at', '<', $start)->sum('quantity'),
                ),
                'donations' => $card((float) $donations[11], (float) $donations[10]),
            ],
            'chart' => [
                'labels' => $months->map(fn ($m) => $m->format('M'))->values(),
                'sales' => $monthly('sales'),
                'tickets' => $monthly('sales', 'tickets'),
                'vote' => $monthly('sales', 'vote'),
                'fund' => $donations,
            ],
            'target' => [
                'goal' => $user->monthly_target_cents ? $user->monthly_target_cents / 100 : null,
                'earned' => $thisEarned,
                'lastMonth' => $lastEarned,
                'today' => (float) $this->orders($user)->where('orders.created_at', '>=', today())->sum(DB::raw($earned)) / 100,
            ],
            'recent' => $this->orders($user)
                ->orderByDesc('orders.id')
                ->limit(7)
                ->select('orders.id', 'orders.name', 'orders.total_cents', 'orders.created_at', 'orders.event_id', 'orders.contest_id', 'orders.campaign_id')
                ->selectRaw('coalesce(events.title, contests.title, campaigns.title) as item')
                ->get()
                ->map(fn ($o) => [
                    'id' => $o->id,
                    'name' => $o->name,
                    'item' => $o->item,
                    'product' => $o->campaign_id ? 'Fund' : ($o->contest_id ? 'Vote' : 'Tickets'),
                    'link' => $o->campaign_id ? "/fund/{$o->campaign_id}" : ($o->contest_id ? "/vote/{$o->contest_id}" : "/tickets/{$o->event_id}"),
                    'amount' => $o->total_cents / 100,
                    'date' => date('j M, g:i A', strtotime($o->created_at)),
                ]),
        ]);
    }

    public function saveTarget(Request $request): RedirectResponse
    {
        $data = $request->validate(['target' => ['required', 'integer', 'min:100', 'max:1000000000']]);

        $request->user()->forceFill(['monthly_target_cents' => $data['target'] * 100])->save();

        return back()->with('success', 'Target saved.');
    }

    public function admin()
    {
        return Inertia::render('admin/home', [
            'stats' => [
                'organizers' => User::where('role', 'organizer')->count(),
                'newThisWeek' => User::where('role', 'organizer')->where('created_at', '>=', now()->subWeek())->count(),
            ],
        ]);
    }

    public function readNotifications(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return back();
    }

    public function soon()
    {
        return Inertia::render('coming-soon');
    }

    // Paid orders belonging to this organizer, or everyone's for admin.
    private function orders(User $user): Builder
    {
        return DB::table('orders')
            ->leftJoin('events', 'events.id', '=', 'orders.event_id')
            ->leftJoin('contests', 'contests.id', '=', 'orders.contest_id')
            ->leftJoin('campaigns', 'campaigns.id', '=', 'orders.campaign_id')
            ->where('orders.status', 'paid')
            ->when($user->role !== 'admin', fn ($q) => $q->where(fn ($q) => $q
                ->where('events.user_id', $user->id)
                ->orWhere('contests.user_id', $user->id)
                ->orWhere('campaigns.user_id', $user->id)));
    }
}
