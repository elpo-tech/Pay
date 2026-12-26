<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\Payout;
use App\Models\User;
use App\Notifications\EventNotice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class WalletController extends Controller
{
    private const MINIMUM = 500;

    public function index(Request $request)
    {
        $user = $request->user();

        $filters = $request->only('search', 'status', 'sort', 'direction');
        $search = trim((string) ($filters['search'] ?? ''));
        $sort = ['amount' => 'amount_cents', 'status' => 'status'][$filters['sort'] ?? ''] ?? 'created_at';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        return Inertia::render('wallet', [
            'filters' => (object) $filters,
            'balance' => array_map(fn ($cents) => $cents / 100, $this->balances($user)),
            'minimum' => self::MINIMUM,
            'phone' => $user->phone,
            'ready' => $user->phone_verified_at !== null && $user->kyc_level >= 1,
            'payouts' => Payout::where('user_id', $user->id)
                ->when($search, fn ($q) => $q->where(fn ($q) => $q
                    ->whereLike('mpesa_receipt', "%{$search}%")
                    ->orWhereLike('note', "%{$search}%")))
                ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
                ->orderBy($sort, $direction)
                ->orderByDesc('id')
                ->paginate(10)
                ->withQueryString()
                ->through(fn ($p) => $this->row($p)),
            // Only admins receive the list of everyone's waiting requests.
            'requests' => $user->role !== 'admin' ? null : Payout::with('user')
                ->where('status', 'requested')
                ->oldest()
                ->get()
                ->map(fn ($p) => $this->row($p) + [
                    'organizer' => $p->user->name,
                    'idName' => DB::table('kyc_records')->where('user_id', $p->user_id)->value('full_name'),
                ]),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['amount' => ['required', 'integer', 'min:' . self::MINIMUM, 'max:500000']]);
        $user = $request->user();

        if (! $user->phone_verified_at || $user->kyc_level < 1) {
            throw ValidationException::withMessages(['amount' => 'Verify your phone and identity first.']);
        }

        DB::transaction(function () use ($user, $data) {
            // Locking the user stops two quick clicks withdrawing the same money.
            User::whereKey($user->id)->lockForUpdate()->first();

            if ($data['amount'] * 100 > $this->balances($user)['available']) {
                throw ValidationException::withMessages(['amount' => 'That is more than your available balance.']);
            }

            Payout::create([
                'user_id' => $user->id,
                'amount_cents' => $data['amount'] * 100,
                'phone' => $user->phone,
                'status' => 'requested',
            ]);
        });

        User::where('role', 'admin')->get()->each(fn ($admin) => rescue(fn () => $admin->notify(
            new EventNotice('Payout requested', "{$user->name} requested KES {$data['amount']}.", '/wallet')
        )));

        return back()->with('success', 'Withdrawal requested.');
    }

    public function paid(Request $request, Payout $payout)
    {
        $request->merge(['mpesa_receipt' => strtoupper(trim((string) $request->input('mpesa_receipt')))]);
        $data = $request->validate(['mpesa_receipt' => ['required', 'alpha_num', 'size:10', 'unique:payouts,mpesa_receipt']]);

        return $this->close($request, $payout, 'paid', $data, 'Payout sent', "was sent. M-Pesa code {$data['mpesa_receipt']}.");
    }

    public function reject(Request $request, Payout $payout)
    {
        $data = $request->validate(['note' => ['required', 'string', 'max:255']]);

        return $this->close($request, $payout, 'rejected', $data, 'Payout not approved', "was not approved: {$data['note']}");
    }

    private function close(Request $request, Payout $payout, string $status, array $data, string $title, string $message)
    {
        // Only a waiting request can change, and only once.
        $changed = Payout::whereKey($payout->id)
            ->where('status', 'requested')
            ->update($data + ['status' => $status, 'handled_by' => $request->user()->id]);

        abort_unless($changed, 409);

        $amount = number_format($payout->amount_cents / 100);
        rescue(fn () => $payout->user->notify(new EventNotice($title, "Your payout of KES {$amount} {$message}", '/wallet')));

        return back()->with('success', 'Payout updated.');
    }

    // Money is released 24 hours after an event ends. Other sales stay pending.
    private function balances(User $user): array
    {
        $ledger = fn () => DB::table('ledger_entries')
            ->leftJoin('events', 'events.id', '=', 'ledger_entries.event_id')
            ->leftJoin('contests', 'contests.id', '=', 'ledger_entries.contest_id')
            ->leftJoin('campaigns', 'campaigns.id', '=', 'ledger_entries.campaign_id')
            ->where('ledger_entries.user_id', $user->id);

        // Donations are released at once, except 48 hours for a first campaign.
        $first = DB::table('campaigns')->where('user_id', $user->id)->whereNotNull('approved_at')->min('id');

        $cutoff = now()->subDay();
        $earned = (int) $ledger()->sum('amount_cents');
        // Released 24 hours after the event ends or the contest closes.
        $released = (int) $ledger()
            ->where(fn ($q) => $q
                ->where(fn ($q) => $q->where('events.status', 'published')->where('events.ends_at', '<', $cutoff))
                ->orWhere(fn ($q) => $q->where('contests.status', 'published')->where('contests.ends_at', '<', $cutoff))
                ->orWhere(fn ($q) => $q->whereIn('campaigns.status', ['published', 'closed'])
                    ->where(fn ($q) => $q->where('campaigns.id', '!=', $first)
                        ->orWhere('ledger_entries.created_at', '<', now()->subHours(48)))))
            ->sum('amount_cents');
        $withdrawn = (int) Payout::where('user_id', $user->id)->where('status', '!=', 'rejected')->sum('amount_cents');

        return ['available' => $released - $withdrawn, 'pending' => $earned - $released];
    }

    private function row(Payout $payout): array
    {
        return [
            'id' => $payout->id,
            'amount' => $payout->amount_cents / 100,
            'phone' => $payout->phone,
            'status' => $payout->status,
            'detail' => $payout->mpesa_receipt ?? $payout->note,
            'date' => $payout->created_at->format('j M Y, g:i A'),
        ];
    }
}
