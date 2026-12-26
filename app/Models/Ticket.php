<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    protected $fillable = ['order_id', 'event_day_id', 'event_id', 'ticket_type_id', 'code', 'admits', 'price_cents'];

    public function type()
    {
        return $this->belongsTo(TicketType::class, 'ticket_type_id');
    }

    public function day()
    {
        return $this->belongsTo(EventDay::class, 'event_day_id');
    }

    // What the QR code holds. The signature stops people inventing tickets.
    public function token(): string
    {
        return $this->id . '.' . hash_hmac('sha256', "ticket:{$this->id}:{$this->code}", config('app.key'));
    }
}
