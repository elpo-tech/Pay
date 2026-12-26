<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\GateStaff;
use App\Models\Ticket;
use App\Support\PhoneNumber;
use App\Support\Sms;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ManageController extends Controller
{
    public function show(Request $request, Event $event)
    {
        $this->allow($request, $event);

        $tickets = Ticket::where('event_id', $event->id);

        $filters = $request->only('search', 'type', 'checked', 'sort', 'direction');
        $search = trim((string) ($filters['search'] ?? ''));
        $phone = PhoneNumber::normalize($search); // phones are matched in full only
        $sort = ['name' => 'orders.name', 'type' => 'ticket_types.name', 'checked' => 'tickets.admitted'][$filters['sort'] ?? ''] ?? 'tickets.id';
        $direction = ($filters['direction'] ?? '') === 'asc' ? 'asc' : 'desc';

        return Inertia::render('tickets/view', [
            'filters' => (object) $filters,
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'status' => $event->status,
                'link' => config('app.url') . "/events/{$event->slug}",
            ],
            'types' => $event->ticketTypes()->orderBy('id')->get()->map(fn ($t) => [
                'id' => $t->id,
                'name' => $t->name,
                'sold' => $t->sold,
                'quantity' => $t->quantity,
                'revenue' => $t->sold * $t->price_cents / 100,
            ]),
            'checkedIn' => (int) (clone $tickets)->sum('admitted'),
            'expected' => (int) (clone $tickets)->sum('admits'),
            'attendees' => DB::table('tickets')
                ->join('orders', 'orders.id', '=', 'tickets.order_id')
                ->join('ticket_types', 'ticket_types.id', '=', 'tickets.ticket_type_id')
                ->where('tickets.event_id', $event->id)
                ->when($search, fn ($q) => $q->where(fn ($q) => $q
                    ->whereLike('orders.name', "%{$search}%")
                    ->orWhere('tickets.code', strtoupper($search))
                    ->when($phone, fn ($q) => $q->orWhere('orders.phone', $phone))))
                ->when((int) ($filters['type'] ?? 0), fn ($q, $type) => $q->where('tickets.ticket_type_id', $type))
                ->when(($filters['checked'] ?? '') === 'yes', fn ($q) => $q->where('tickets.admitted', '>', 0))
                ->when(($filters['checked'] ?? '') === 'no', fn ($q) => $q->where('tickets.admitted', 0))
                ->orderBy($sort, $direction)
                ->orderByDesc('tickets.id')
                ->select('tickets.id', 'orders.name', 'orders.phone', 'ticket_types.name as type', 'tickets.admits', 'tickets.admitted')
                ->paginate(20)
                ->withQueryString()
                ->through(function ($row) {
                    $row->phone = substr($row->phone, 0, 6) . '***' . substr($row->phone, -3);

                    return $row;
                }),
            'staff' => GateStaff::where('event_id', $event->id)->get()->map(fn ($s) => [
                'id' => $s->id,
                'name' => $s->name,
                'phone' => $s->phone,
                'link' => config('app.url') . "/scan/{$s->token}",
            ]),
        ]);
    }

    public function addStaff(Request $request, Event $event)
    {
        $this->allow($request, $event);

        $request->merge(['phone' => PhoneNumber::normalize($request->input('phone'))]);
        $data = $request->validate(
            ['name' => ['required', 'string', 'max:80'], 'phone' => ['required']],
            ['phone.required' => 'Enter a valid Kenyan number.'],
        );

        abort_if(GateStaff::where('event_id', $event->id)->count() >= 20, 422, 'Too many gate staff.');

        $staff = GateStaff::create($data + ['event_id' => $event->id, 'token' => Str::random(40)]);

        rescue(fn () => Sms::send($staff->phone, "Gate scanner for {$event->title}: " . config('app.url') . "/scan/{$staff->token}"));

        return back()->with('success', 'Gate staff added.');
    }

    public function removeStaff(Request $request, Event $event, GateStaff $staff)
    {
        $this->allow($request, $event);
        abort_unless($staff->event_id === $event->id, 404);

        $staff->delete(); // their link stops working immediately

        return back()->with('success', 'Gate staff removed.');
    }

    public function export(Request $request, Event $event)
    {
        $this->allow($request, $event);

        return response()->streamDownload(function () use ($event) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Name', 'Phone', 'Ticket', 'Code', 'Admits', 'Admitted']);

            // Stops spreadsheet programs running a name as a formula.
            $safe = fn ($value) => preg_match('/^[=+\-@]/', (string) $value) ? "'" . $value : $value;

            foreach (Ticket::with('type')->where('event_id', $event->id)->cursor() as $ticket) {
                $order = DB::table('orders')->find($ticket->order_id);
                $phone = substr($order->phone, 0, 6) . '***' . substr($order->phone, -3);

                fputcsv($file, [$safe($order->name), $phone, $safe($ticket->type->name), $ticket->code, $ticket->admits, $ticket->admitted]);
            }

            fclose($file);
        }, "attendees-{$event->slug}.csv");
    }

    private function allow(Request $request, Event $event): void
    {
        $user = $request->user();

        abort_unless($user->role === 'admin' || $event->user_id === $user->id, 403);
    }
}
