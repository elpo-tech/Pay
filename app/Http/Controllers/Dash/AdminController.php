<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

// Every route to this controller must use the EnsureAdmin middleware.
class AdminController extends Controller
{
    public function organizers(Request $request)
    {
        $filters = $request->only('search', 'status', 'kyc', 'phone', 'signin', 'sort', 'direction');

        return Inertia::render('admin/organizers', [
            'filters' => (object) $filters,
            'organizers' => $this->organizerQuery($filters)
                ->paginate(15)
                ->withQueryString()
                ->through(fn (User $user) => $this->organizerRow($user)),
            'totals' => [
                'all' => User::where('role', 'organizer')->count(),
                'verified' => User::where('role', 'organizer')->where('kyc_level', '>=', 1)->count(),
                'suspended' => User::where('role', 'organizer')->where('status', 'suspended')->count(),
            ],
        ]);
    }

    public function setStatus(Request $request, User $user)
    {
        abort_unless($user->role === 'organizer', 403);
        $data = $request->validate(['status' => ['required', 'in:active,suspended']]);

        $user->forceFill(['status' => $data['status'], 'remember_token' => null])->save();

        // A suspended person is signed out straight away.
        if ($data['status'] === 'suspended') {
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        return back()->with('success', $data['status'] === 'suspended' ? 'Organizer suspended.' : 'Organizer activated.');
    }

    public function exportOrganizers(Request $request)
    {
        $query = $this->organizerQuery($request->only('search', 'status', 'kyc', 'phone', 'signin', 'sort', 'direction'));

        return $this->csv('organizers.csv',
            ['Name', 'Email', 'Phone', 'Phone verified', 'KYC level', 'Status', 'Events', 'Contests', 'Campaigns', 'Sales', 'Commission', 'Paid out', 'Joined'],
            function () use ($query) {
                foreach ($query->lazy(200) as $user) {
                    $r = $this->organizerRow($user);
                    yield [$r['name'], $r['email'], $r['phone'], $r['phoneVerified'] ? 'Yes' : 'No', $r['kyc'], $r['status'],
                        $r['events'], $r['contests'], $r['campaigns'], $r['sales'], $r['commission'], $r['paidOut'], $r['joined']];
                }
            });
    }

    public function transactions(Request $request)
    {
        $filters = $request->only('search', 'status', 'product', 'from', 'to', 'sort', 'direction');
        $paid = $this->transactionQuery($filters)->where('orders.status', 'paid');

        return Inertia::render('admin/transactions', [
            'filters' => (object) $filters,
            // Totals follow the filters, and count paid transactions only.
            'totals' => [
                'count' => (clone $paid)->count(),
                'sales' => (clone $paid)->sum('orders.total_cents') / 100,
                'commission' => (clone $paid)->sum('orders.commission_cents') / 100,
            ],
            'transactions' => $this->sorted($this->transactionQuery($filters), $filters)
                ->paginate(20)
                ->withQueryString()
                ->through(fn ($row) => $this->transactionRow($row)),
        ]);
    }

    public function exportTransactions(Request $request)
    {
        $filters = $request->only('search', 'status', 'product', 'from', 'to', 'sort', 'direction');
        $query = $this->sorted($this->transactionQuery($filters), $filters);

        return $this->csv('transactions.csv',
            ['Date', 'Order', 'Payer', 'Phone', 'Email', 'Product', 'Item', 'Organizer', 'Total', 'Commission', 'Net', 'Status', 'M-Pesa code', 'Reason'],
            function () use ($query) {
                foreach ($query->cursor() as $row) {
                    $r = $this->transactionRow($row);
                    yield [$r['date'], $r['id'], $r['name'], $r['phone'], $r['email'], $r['product'], $r['item'], $r['organizer'],
                        $r['total'], $r['commission'], $r['net'], $r['status'], $r['receipt'], $r['reason']];
                }
            });
    }

    private function organizerQuery(array $filters)
    {
        $search = trim((string) ($filters['search'] ?? ''));
        $sort = ['name' => 'name', 'joined' => 'created_at', 'sales' => 'sales_cents'][$filters['sort'] ?? ''] ?? 'created_at';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        $count = fn (string $table) => DB::table($table)->selectRaw('count(*)')->whereColumn("{$table}.user_id", 'users.id')->whereNull('deleted_at');
        $owned = fn (string $column) => DB::table('orders')
            ->leftJoin('events', 'events.id', '=', 'orders.event_id')
            ->leftJoin('contests', 'contests.id', '=', 'orders.contest_id')
            ->leftJoin('campaigns', 'campaigns.id', '=', 'orders.campaign_id')
            ->where('orders.status', 'paid')
            ->whereRaw('coalesce(events.user_id, contests.user_id, campaigns.user_id) = users.id')
            ->selectRaw("coalesce(sum(orders.{$column}), 0)");

        return User::query()
            ->where('role', 'organizer')
            ->select('users.*')
            ->addSelect([
                'events_count' => $count('events'),
                'contests_count' => $count('contests'),
                'campaigns_count' => $count('campaigns'),
                'sales_cents' => $owned('total_cents'),
                'commission_cents' => $owned('commission_cents'),
                'paid_out_cents' => DB::table('payouts')->selectRaw('coalesce(sum(amount_cents), 0)')->whereColumn('payouts.user_id', 'users.id')->where('status', 'paid'),
                'id_name' => DB::table('kyc_records')->select('full_name')->whereColumn('kyc_records.user_id', 'users.id')->limit(1),
                'id_number' => DB::table('kyc_records')->select('id_number')->whereColumn('kyc_records.user_id', 'users.id')->limit(1),
                'last_seen' => DB::table('sessions')->selectRaw('max(last_activity)')->whereColumn('sessions.user_id', 'users.id'),
            ])
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('name', "%{$search}%")
                ->orWhereLike('email', "%{$search}%")
                ->orWhereLike('phone', '%' . ltrim($search, '0+') . '%')))
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when(($filters['kyc'] ?? '') === 'yes', fn ($q) => $q->where('kyc_level', '>=', 1))
            ->when(($filters['kyc'] ?? '') === 'no', fn ($q) => $q->where('kyc_level', 0))
            ->when(($filters['phone'] ?? '') === 'yes', fn ($q) => $q->whereNotNull('phone_verified_at'))
            ->when(($filters['phone'] ?? '') === 'no', fn ($q) => $q->whereNull('phone_verified_at'))
            ->when(($filters['signin'] ?? '') === 'google', fn ($q) => $q->whereNotNull('google_id'))
            ->when(($filters['signin'] ?? '') === 'password', fn ($q) => $q->whereNull('google_id'))
            ->orderBy($sort, $direction)
            ->orderByDesc('id');
    }

    private function organizerRow(User $user): array
    {
        // Only the last three digits of an ID number are ever sent to the browser.
        $idNumber = $user->id_number ? rescue(fn () => '*****' . substr(Crypt::decryptString($user->id_number), -3)) : null;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'phoneVerified' => $user->phone_verified_at !== null,
            'kyc' => (int) $user->kyc_level,
            'idName' => $user->id_name,
            'idNumber' => $idNumber,
            'signin' => $user->google_id ? 'Google' : 'Password',
            'status' => $user->status,
            'events' => (int) $user->events_count,
            'contests' => (int) $user->contests_count,
            'campaigns' => (int) $user->campaigns_count,
            'sales' => $user->sales_cents / 100,
            'commission' => $user->commission_cents / 100,
            'paidOut' => $user->paid_out_cents / 100,
            'joined' => $user->created_at->format('j M Y'),
            'lastSeen' => $user->last_seen ? date('j M Y, g:i A', $user->last_seen) : null,
        ];
    }

    private function transactionQuery(array $filters): Builder
    {
        $search = trim((string) ($filters['search'] ?? ''));
        $date = fn (string $key) => preg_match('/^\d{4}-\d{2}-\d{2}$/', $filters[$key] ?? '') ? $filters[$key] : null;
        $product = ['tickets' => 'orders.event_id', 'vote' => 'orders.contest_id', 'fund' => 'orders.campaign_id'][$filters['product'] ?? ''] ?? null;

        return DB::table('orders')
            ->leftJoin('events', 'events.id', '=', 'orders.event_id')
            ->leftJoin('contests', 'contests.id', '=', 'orders.contest_id')
            ->leftJoin('campaigns', 'campaigns.id', '=', 'orders.campaign_id')
            ->leftJoin('users', 'users.id', '=', DB::raw('coalesce(events.user_id, contests.user_id, campaigns.user_id)'))
            ->select('orders.*', 'users.name as organizer')
            ->selectRaw('coalesce(events.title, contests.title, campaigns.title) as item')
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('orders.name', "%{$search}%")
                ->orWhereLike('orders.phone', '%' . ltrim($search, '0+') . '%')
                ->orWhereLike('orders.mpesa_receipt', "%{$search}%")
                ->orWhereLike('orders.reference', "%{$search}%")
                ->orWhereLike('users.name', "%{$search}%")
                ->orWhereLike('events.title', "%{$search}%")
                ->orWhereLike('contests.title', "%{$search}%")
                ->orWhereLike('campaigns.title', "%{$search}%")))
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('orders.status', $v))
            ->when($product, fn ($q) => $q->whereNotNull($product))
            ->when($date('from'), fn ($q, $v) => $q->whereDate('orders.created_at', '>=', $v))
            ->when($date('to'), fn ($q, $v) => $q->whereDate('orders.created_at', '<=', $v));
    }

    private function sorted(Builder $query, array $filters): Builder
    {
        $sort = ['total' => 'orders.total_cents', 'date' => 'orders.created_at'][$filters['sort'] ?? ''] ?? 'orders.id';

        return $query->orderBy($sort, ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc')->orderByDesc('orders.id');
    }

    private function transactionRow(object $row): array
    {
        return [
            'id' => $row->id,
            'date' => date('j M Y, g:i A', strtotime($row->created_at)),
            'name' => $row->name,
            'phone' => $row->phone,
            'email' => $row->email,
            'product' => $row->campaign_id ? 'Fund' : ($row->contest_id ? 'Vote' : 'Tickets'),
            'item' => $row->item,
            'organizer' => $row->organizer,
            'total' => $row->total_cents / 100,
            'commission' => $row->commission_cents / 100,
            'net' => ($row->total_cents - $row->commission_cents) / 100,
            'status' => $row->status,
            'receipt' => $row->mpesa_receipt,
            'checkoutId' => $row->checkout_request_id,
            'reason' => $row->failure_reason,
            'message' => $row->message,
        ];
    }

    private function csv(string $name, array $headings, callable $rows)
    {
        return response()->streamDownload(function () use ($headings, $rows) {
            $file = fopen('php://output', 'w');
            fputcsv($file, $headings);

            // Stops spreadsheet programs running a value as a formula.
            foreach ($rows() as $row) {
                fputcsv($file, array_map(fn ($v) => is_string($v) && preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v, $row));
            }

            fclose($file);
        }, $name);
    }
}
