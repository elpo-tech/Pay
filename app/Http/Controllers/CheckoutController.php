<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Order;
use App\Models\Ticket;
use App\Support\PhoneNumber;
use App\Support\Sms;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request, Event $event)
    {
        $request->merge(['phone' => PhoneNumber::normalize($request->input('phone'))]);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required'],
            'email' => ['nullable', 'email', 'max:255'],
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.id' => ['required', 'integer', 'distinct'],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:100'],
        ], [
            'phone.required' => 'Enter a valid Kenyan number.',
            'items.required' => 'Choose at least one ticket.',
        ]);

        abort_unless(
            $event->status === 'published' && ($event->ends_at ?? $event->starts_at)->isFuture(),
            409,
        );

        // Everything or nothing. The row lock stops two buyers taking the last ticket.
        $order = DB::transaction(function () use ($event, $data) {
            $types = $event->ticketTypes()->lockForUpdate()->get()->keyBy('id');

            $order = Order::create([
                'event_id' => $event->id,
                'reference' => Str::random(32),
                'name' => $data['name'],
                'phone' => $data['phone'],
                'email' => $data['email'] ?? null,
                'total_cents' => 0,
                'status' => 'paid',
            ]);

            foreach ($data['items'] as $item) {
                $type = $types->get($item['id']);
                $fail = fn (string $message) => throw ValidationException::withMessages(['items' => $message]);

                if (! $type) {
                    $fail('That ticket is no longer available.');
                }

                if ((int) $type->price_cents > 0) {
                    $fail('M-Pesa payment is coming soon.');
                }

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

                for ($i = 0; $i < $item['qty']; $i++) {
                    $order->tickets()->create([
                        'event_id' => $event->id,
                        'ticket_type_id' => $type->id,
                        'code' => Str::upper(Str::random(8)),
                        'admits' => $type->admits,
                        'price_cents' => 0,
                    ]);
                }
            }

            return $order;
        });

        $url = config('app.url') . "/orders/{$order->reference}";

        // A failed message must not lose the ticket.
        rescue(fn () => Sms::send($order->phone, "Your tickets for {$event->title}: {$url}"));

        if ($order->email) {
            rescue(fn () => Mail::send('emails.notice', [
                'heading' => 'Your tickets',
                'name' => $order->name,
                'body' => "Your tickets for {$event->title} are ready. Open the link and show the QR code at the gate.",
                'url' => $url,
            ], fn ($message) => $message->to($order->email)->subject("Your tickets: {$event->title}")));
        }

        return redirect("/orders/{$order->reference}")->with('success', 'Your tickets are ready.');
    }

    public function show(Order $order)
    {
        $event = $order->event;

        return inertia('site/order', [
            'order' => [
                'name' => $order->name,
                'event' => $event->title,
                'starts' => $event->starts_at?->format('D, j M Y, g:i A'),
                'venue' => $event->venue,
                'tickets' => $order->tickets()->with('type')->get()->map(fn (Ticket $ticket) => [
                    'code' => $ticket->code,
                    'token' => $ticket->token(),
                    'type' => $ticket->type->name,
                    'admits' => $ticket->admits,
                ]),
            ],
        ]);
    }
}
