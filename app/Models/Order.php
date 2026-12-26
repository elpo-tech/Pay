<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'event_id', 'event_day_id', 'contest_id', 'reference', 'name', 'phone', 'email', 'total_cents', 'status',
        'items', 'commission_cents', 'checkout_request_id', 'mpesa_receipt', 'failure_reason',
    ];

    protected $casts = ['items' => 'array'];

    public function event()
    {
        return $this->belongsTo(Event::class)->withTrashed();
    }

    public function contest()
    {
        return $this->belongsTo(Contest::class)->withTrashed();
    }

    public function campaign()
    {
        return $this->belongsTo(Campaign::class)->withTrashed();
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }
}
