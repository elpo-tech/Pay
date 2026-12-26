<?php

namespace App\Services;

use App\Models\Order;
use App\Models\TicketType;
use App\Support\Sms;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class Payments
{
    public function __construct(private Mpesa $mpesa) {}

    // Money is in: create the tickets. Safe to call twice for the same order.
    public function fulfil(Order $order, ?string $receipt = null): void
    {
        $fulfilled = DB::transaction(function () use ($order, $receipt) {
            $locked = Order::lockForUpdate()->find($order->id);

            if ($locked->status === 'paid') {
                if ($receipt && ! $locked->mpesa_receipt) {
                    $locked->update(['mpesa_receipt' => $receipt]);
                }

                return false;
            }

            // Paid after the hold was released: take the stock again.
            $released = $locked->status !== 'pending';

            foreach ($locked->items as $item) {
                if ($released) {
                    TicketType::where('id', $item['type_id'])->increment('sold', $item['qty']);
                }

                for ($i = 0; $i < $item['qty']; $i++) {
                    $locked->tickets()->create([
                        'event_id' => $locked->event_id,
                        'ticket_type_id' => $item['type_id'],
                        'code' => Str::upper(Str::random(8)),
                        'admits' => $item['admits'],
                        'price_cents' => $item['price_cents'],
                    ]);
                }
            }

            if ($locked->total_cents > 0) {
                foreach (['sale' => $locked->total_cents, 'commission' => -$locked->commission_cents] as $type => $amount) {
                    DB::table('ledger_entries')->insert([
                        'user_id' => $locked->event->user_id,
                        'event_id' => $locked->event_id,
                        'order_id' => $locked->id,
                        'type' => $type,
                        'amount_cents' => $amount,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            $locked->update(['status' => 'paid', 'mpesa_receipt' => $receipt, 'failure_reason' => null]);

            return true;
        });

        if ($fulfilled) {
            $this->send($order->fresh());
        }
    }

    // Payment did not happen: give the held tickets back.
    public function release(Order $order, string $status, ?string $reason = null): void
    {
        DB::transaction(function () use ($order, $status, $reason) {
            $locked = Order::lockForUpdate()->find($order->id);

            if ($locked->status !== 'pending') {
                return;
            }

            foreach ($locked->items as $item) {
                TicketType::where('id', $item['type_id'])->decrement('sold', $item['qty']);
            }

            $locked->update(['status' => $status, 'failure_reason' => $reason]);
        });
    }

    // Asks Safaricom about a payment whose callback has not arrived.
    public function refresh(Order $order): void
    {
        if ($order->status !== 'pending'
            || $order->created_at->gt(now()->subSeconds(20))
            || ! Cache::add("stk-query:{$order->id}", true, 15)) {
            return;
        }

        $code = $order->checkout_request_id
            ? rescue(fn () => $this->mpesa->query($order->checkout_request_id))
            : null;

        if ($code === '0') {
            $this->fulfil($order);
        } elseif ($code !== null) {
            $this->release($order, $code === '1032' ? 'cancelled' : 'failed');
        } elseif ($order->created_at->lt(now()->subMinutes(5))) {
            $this->release($order, 'expired');
        }
    }

    private function send(Order $order): void
    {
        $title = $order->event->title;
        $url = config('app.url') . "/orders/{$order->reference}";

        // A failed message must not lose the ticket.
        rescue(fn () => Sms::send($order->phone, "Your tickets for {$title}: {$url}"));

        if ($order->email) {
            rescue(fn () => Mail::send('emails.notice', [
                'heading' => 'Your tickets',
                'name' => $order->name,
                'body' => "Your tickets for {$title} are ready. Open the link and show the QR code at the gate.",
                'url' => $url,
            ], fn ($message) => $message->to($order->email)->subject("Your tickets: {$title}")));
        }
    }
}
