<?php

namespace App\Http\Controllers;

use App\Models\GateStaff;
use App\Models\Ticket;
use App\Support\PhoneNumber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScanController extends Controller
{
    public function show(string $token)
    {
        $staff = $this->staff($token);

        return inertia('scan', [
            'token' => $token,
            'staff' => $staff->name,
            'event' => $staff->event->title,
        ]);
    }

    public function check(Request $request, string $token)
    {
        $staff = $this->staff($token);
        $input = trim($request->validate(['code' => ['required', 'string', 'max:100']])['code']);

        // A phone number lists that buyer's tickets for this event.
        if ($phone = PhoneNumber::normalize($input)) {
            $tickets = Ticket::with('type')
                ->where('event_id', $staff->event_id)
                ->whereIn('order_id', DB::table('orders')->where('phone', $phone)->select('id'))
                ->get();

            return response()->json($tickets->isEmpty()
                ? ['result' => 'INVALID', 'message' => 'No tickets for that number.']
                : ['result' => 'LIST', 'tickets' => $tickets->map(fn ($t) => [
                    'code' => $t->code,
                    'label' => "{$t->type->name}, {$t->admitted} of {$t->admits} in",
                ])]);
        }

        return response()->json(DB::transaction(function () use ($input, $staff) {
            $isQr = str_contains($input, '.');

            // The lock means two gates cannot admit the same ticket at once.
            $ticket = Ticket::query()
                ->when($isQr,
                    fn ($q) => $q->where('id', (int) strtok($input, '.')),
                    fn ($q) => $q->where('code', strtoupper($input)))
                ->lockForUpdate()
                ->first();

            if (! $ticket || ($isQr && ! hash_equals($ticket->token(), $input))) {
                return ['result' => 'INVALID', 'message' => 'This is not a genuine ticket.'];
            }

            if ($ticket->event_id !== $staff->event_id) {
                return ['result' => 'WRONG EVENT', 'message' => 'This ticket is for another event.'];
            }

            if ($ticket->status !== 'valid') {
                return ['result' => 'CANCELLED', 'message' => 'This ticket is no longer valid.'];
            }

            if ($ticket->event_day_id && ! $ticket->day->date->isToday()) {
                return ['result' => 'WRONG DAY', 'message' => 'This ticket is for ' . $ticket->day->date->format('D, j M') . '.'];
            }

            $holder = DB::table('orders')->where('id', $ticket->order_id)->value('name');

            if ($ticket->admitted >= $ticket->admits) {
                $first = DB::table('ticket_scans')->where('ticket_id', $ticket->id)->orderBy('id')->first();

                return [
                    'result' => 'ALREADY USED',
                    'message' => $first
                        ? "First scanned at {$first->created_at} by {$first->staff_name}."
                        : 'Already used.',
                ];
            }

            $ticket->increment('admitted');
            DB::table('ticket_scans')->insert([
                'ticket_id' => $ticket->id,
                'staff_name' => $staff->name,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'result' => 'VALID',
                'message' => "{$holder} · {$ticket->type->name} · {$ticket->admitted} of {$ticket->admits} admitted",
            ];
        }));
    }

    // The link works until one day after the event ends.
    private function staff(string $token): GateStaff
    {
        $staff = GateStaff::where('token', $token)->firstOrFail();
        $event = $staff->event;

        abort_unless($event && in_array($event->status, ['published', 'paused']), 404);
        abort_if(($event->ends_at ?? $event->starts_at)->addDay()->isPast(), 410, 'This scan link has expired.');

        return $staff;
    }
}
