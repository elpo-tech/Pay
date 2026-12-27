<?php

namespace App\Services;

use App\Models\Nominee;
use App\Models\Order;
use App\Models\TicketType;
use App\Models\User;
use App\Notifications\EventNotice;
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
        if ($order->campaign_id) {
            $this->fulfilDonation($order, $receipt);

            return;
        }

        if ($order->contest_id) {
            $this->fulfilVotes($order, $receipt);

            return;
        }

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

            if ($released && $locked->event_day_id) {
                DB::table('event_days')->where('id', $locked->event_day_id)->increment('sold', array_sum(array_column($locked->items, 'qty')));
            }

            foreach ($locked->items as $item) {
                if ($released) {
                    TicketType::where('id', $item['type_id'])->increment('sold', $item['qty']);
                }

                for ($i = 0; $i < $item['qty']; $i++) {
                    $locked->tickets()->create([
                        'event_day_id' => $locked->event_day_id,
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

            foreach ($locked->event_id ? $locked->items : [] as $item) {
                TicketType::where('id', $item['type_id'])->decrement('sold', $item['qty']);
            }

            if ($locked->event_day_id) {
                DB::table('event_days')->where('id', $locked->event_day_id)->decrement('sold', array_sum(array_column($locked->items, 'qty')));
            }

            $locked->update(['status' => $status, 'failure_reason' => $reason]);
        });
    }

    // Asks Safaricom about a payment whose callback has not arrived.
    public function refresh(Order $order): void
    {
        if (
            $order->status !== 'pending'
            || $order->created_at->gt(now()->subSeconds(20))
            || ! Cache::add("stk-query:{$order->id}", true, 15)
        ) {
            return;
        }

        $code = $order->checkout_request_id
            ? rescue(fn() => $this->mpesa->query($order->checkout_request_id))
            : null;

        if ($code === '0') {
            $this->fulfil($order);
        } elseif ($code !== null) {
            $this->release($order, $code === '1032' ? 'cancelled' : 'failed');
        } elseif ($order->created_at->lt(now()->subMinutes(5))) {
            $this->release($order, 'expired');
        }
    }

    // Money is in: record the donation, once.
    private function fulfilDonation(Order $order, ?string $receipt): void
    {
        $done = DB::transaction(function () use ($order, $receipt) {
            $locked = Order::lockForUpdate()->find($order->id);

            if ($locked->status === 'paid') {
                if ($receipt && ! $locked->mpesa_receipt) {
                    $locked->update(['mpesa_receipt' => $receipt]);
                }

                return false;
            }

            $campaign = $locked->campaign;
            $campaign->increment('raised_cents', $locked->items[0]['amount']);
            $campaign->increment('donors_count');

            foreach (['sale' => $locked->total_cents, 'commission' => -$locked->commission_cents] as $type => $amount) {
                DB::table('ledger_entries')->insert([
                    'user_id' => $campaign->user_id,
                    'campaign_id' => $campaign->id,
                    'order_id' => $locked->id,
                    'type' => $type,
                    'amount_cents' => $amount,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $locked->update(['status' => 'paid', 'mpesa_receipt' => $receipt, 'failure_reason' => null]);

            return true;
        });

        if (! $done) {
            return;
        }

        $order = $order->fresh();
        $campaign = $order->campaign;
        $text = 'We received your KES ' . number_format($order->total_cents / 100) . " for {$campaign->title}. Thank you.";

        rescue(fn() => Sms::send($order->phone, "ELPO PAY: {$text}"));

        if ($order->email) {
            rescue(fn() => Mail::send('emails.notice', [
                'heading' => 'Donation receipt',
                'name' => $order->name,
                'body' => $text . ($order->mpesa_receipt ? " M-Pesa code {$order->mpesa_receipt}." : ''),
                'url' => config('app.url') . "/campaigns/{$campaign->slug}",
            ], fn($message) => $message->to($order->email)->subject('Your donation receipt')));
        }

        rescue(fn() => $campaign->organizer->notify(
            new EventNotice('New donation', 'KES ' . number_format($order->items[0]['amount'] / 100) . " for {$campaign->title}.", "/fund/{$campaign->id}")
        ));
    }

    // Money is in: count the votes, once.
    private function fulfilVotes(Order $order, ?string $receipt): void
    {
        $outcome = DB::transaction(function () use ($order, $receipt) {
            $locked = Order::lockForUpdate()->find($order->id);

            if (in_array($locked->status, ['paid', 'late'])) {
                if ($receipt && ! $locked->mpesa_receipt) {
                    $locked->update(['mpesa_receipt' => $receipt]);
                }

                return null;
            }

            $contest = $locked->contest;
            $item = $locked->items[0];
            $nominee = Nominee::find($item['nominee_id']);

            // Started before closing and confirmed within 2 minutes still counts.
            if (! $nominee || $locked->created_at->gt($contest->ends_at) || now()->gt($contest->ends_at->copy()->addMinutes(2))) {
                $locked->update(['status' => 'late', 'mpesa_receipt' => $receipt]);

                return 'late';
            }

            DB::table('votes')->insert([
                'contest_id' => $contest->id,
                'contest_category_id' => $nominee->contest_category_id,
                'nominee_id' => $nominee->id,
                'order_id' => $locked->id,
                'phone' => $locked->phone,
                'quantity' => $item['qty'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $nominee->increment('votes_count', $item['qty']);

            foreach (['sale' => $locked->total_cents, 'commission' => -$locked->commission_cents] as $type => $amount) {
                DB::table('ledger_entries')->insert([
                    'user_id' => $contest->user_id,
                    'contest_id' => $contest->id,
                    'order_id' => $locked->id,
                    'type' => $type,
                    'amount_cents' => $amount,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $locked->update(['status' => 'paid', 'mpesa_receipt' => $receipt, 'failure_reason' => null]);
            return "{$item['qty']} vote(s) for {$nominee->name}";
        });

        if ($outcome === 'late') {
            User::where('role', 'admin')->get()->each(fn($admin) => rescue(fn() => $admin->notify(
                new EventNotice('Refund needed', "Vote payment from {$order->phone} arrived too late to count (order {$order->id}).")
            )));
        } elseif ($outcome) {
            rescue(fn() => Sms::send($order->phone, "ELPO PAY: we counted {$outcome}. Thank you."));
        }
    }

    private function send(Order $order): void
    {
        $title = $order->event->title;
        $url = config('app.url') . "/orders/{$order->reference}";

        // A failed message must not lose the ticket.
        rescue(fn() => Sms::send($order->phone, "Your tickets for {$title}: {$url}"));

        if ($order->email) {
            rescue(fn() => Mail::send('emails.notice', [
                'heading' => 'Your tickets',
                'name' => $order->name,
                'body' => "Your tickets for {$title} are ready. Open the link and show the QR code at the gate.",
                'url' => $url,
            ], fn($message) => $message->to($order->email)->subject("Your tickets: {$title}")));
        }
    }
}
