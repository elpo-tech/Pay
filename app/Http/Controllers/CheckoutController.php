<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Order;
use App\Models\Ticket;
use App\Services\Mpesa;
use App\Services\Payments;
use App\Support\PhoneNumber;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request, Event $event, Mpesa $mpesa, Payments $payments)
    {
        $request->merge(['phone' => PhoneNumber::normalize($request->input('phone'))]);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required'],
            'email' => ['nullable', 'email', 'max:255'],
            'day_id' => ['nullable', 'integer'],
            'terms' => ['accepted'],
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.id' => ['required', 'integer', 'distinct'],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:100'],
        ], [
            'phone.required' => 'Enter a valid Kenyan number.',
            'items.required' => 'Choose at least one ticket.',
            'terms.accepted' => 'Please accept the Terms and Conditions.',
        ]);

        abort_unless(
            $event->status === 'published' && ($event->ends_at ?? $event->starts_at)->isFuture(),
            409,
        );

        // Hold the tickets. The row lock stops two buyers taking the last one.
        $order = DB::transaction(function () use ($event, $data) {
            $types = $event->ticketTypes()->lockForUpdate()->get()->keyBy('id');
            $fail = fn (string $message) => throw ValidationException::withMessages(['items' => $message]);

            $waiting = Order::where('event_id', $event->id)
                ->where('phone', $data['phone'])
                ->where('status', 'pending')
                ->exists();

            if ($waiting) {
                $fail('A payment for this number is still in progress. Finish it or wait 5 minutes.');
            }

            // Events sold by day have a limit for each date.
            $days = $event->days()->lockForUpdate()->get();
            $day = null;

            if ($days->isNotEmpty()) {
                $day = $days->firstWhere('id', $data['day_id'] ?? null) ?? $fail('Choose a day.');
                $wanted = array_sum(array_column($data['items'], 'qty'));

                if ($day->date->lt(today())) {
                    $fail('That day has passed.');
                }

                if ($day->sold + $wanted > $day->capacity) {
                    $fail($day->capacity > $day->sold ? 'Only ' . ($day->capacity - $day->sold) . ' left for that day.' : 'That day is sold out.');
                }

                $day->increment('sold', $wanted);
            }

            $items = [];
            $base = $fee = 0;

            foreach ($data['items'] as $item) {
                $type = $types->get($item['id']) ?? $fail('That ticket is no longer available.');

                // The order limit also applies per phone number.
                $already = Ticket::where('ticket_type_id', $type->id)
                    ->whereIn('order_id', Order::where('phone', $data['phone'])->select('id'))
                    ->count();

                if ($already + $item['qty'] > $type->max_per_order) {
                    $fail("You can get at most {$type->max_per_order} {$type->name} tickets per phone number.");
                }

                if ($type->sold + $item['qty'] > $type->quantity) {
                    $fail("Not enough {$type->name} tickets left.");
                }

                $type->increment('sold', $item['qty']);

                $price = (int) $type->price_cents;
                $base += $price * $item['qty'];
                $fee += (int) round($price * 0.05) * $item['qty']; // 5% per ticket

                $items[] = ['type_id' => $type->id, 'qty' => $item['qty'], 'price_cents' => $price, 'admits' => $type->admits];
            }

            // M-Pesa takes whole shillings only, so round up.
            $pass = $event->fee_mode === 'pass';
            $total = (int) ceil(($base + ($pass ? $fee : 0)) / 100) * 100;

            if ($total > 25000000) {
                $fail('One payment cannot be more than KES 250,000.');
            }

            return Order::create([
                'event_id' => $event->id,
                'event_day_id' => $day?->id,
                'reference' => Str::random(32),
                'name' => $data['name'],
                'phone' => $data['phone'],
                'email' => $data['email'] ?? null,
                'items' => $items,
                'total_cents' => $total,
                'commission_cents' => $pass ? $total - $base : $fee,
                'status' => 'pending',
            ]);
        });

        if ($order->total_cents === 0) {
            $payments->fulfil($order);

            return redirect("/orders/{$order->reference}")->with('success', 'Your tickets are ready.');
        }

        try {
            $id = $mpesa->stkPush($order->phone, intdiv($order->total_cents, 100), "ELPO{$order->id}");
            $order->update(['checkout_request_id' => $id]);
        } catch (\Throwable $e) {
            report($e);
            $payments->release($order, 'failed');

            throw ValidationException::withMessages(['items' => 'We could not reach M-Pesa. Please try again.']);
        }

        return redirect("/orders/{$order->reference}");
    }

    public function show(Order $order, Payments $payments)
    {
        if ($order->campaign_id) {
            return redirect("/donations/{$order->reference}");
        }

        if ($order->contest_id) {
            return redirect("/votes/{$order->reference}");
        }

        $payments->refresh($order);
        $order->refresh();
        $event = $order->event;

        return inertia('site/order', [
            'order' => [
                'status' => $order->status,
                'total' => $order->total_cents / 100,
                'name' => $order->name,
                'event' => $event->title,
                'slug' => $event->slug,
                'starts' => $event->starts_at?->format('D, j M Y, g:i A'),
                'venue' => $event->venue,
                'tickets' => $order->tickets()->with('type', 'day')->get()->map(fn (Ticket $ticket) => [
                    'code' => $ticket->code,
                    'token' => $ticket->token(),
                    'type' => $ticket->type->name,
                    'day' => $ticket->day?->date->format('D, j M Y'),
                    'admits' => $ticket->admits,
                ]),
            ],
        ]);
    }

    // Safaricom calls this with the result of a payment.
    public function callback(Request $request, string $secret, Payments $payments)
    {
        abort_unless(hash_equals((string) config('services.mpesa.callback_secret'), $secret), 404);

        $result = $request->input('Body.stkCallback', []);
        $order = isset($result['CheckoutRequestID'])
            ? Order::where('checkout_request_id', $result['CheckoutRequestID'])->first()
            : null;

        if (! $order) {
            Log::warning('Unmatched M-Pesa callback', $result);
        } elseif ((string) $result['ResultCode'] === '0') {
            $meta = collect($result['CallbackMetadata']['Item'] ?? [])->pluck('Value', 'Name');

            if ((int) round($meta->get('Amount', 0) * 100) >= $order->total_cents) {
                $payments->fulfil($order, $meta->get('MpesaReceiptNumber'));
            } else {
                Log::warning('M-Pesa amount is too low', $result);
            }
        } else {
            $status = (string) $result['ResultCode'] === '1032' ? 'cancelled' : 'failed';
            $payments->release($order, $status, $result['ResultDesc'] ?? null);
        }

        return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
    }
}
