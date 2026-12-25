<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TicketType extends Model
{
    protected $fillable =
    [
        'name',
        'price_cents',
        'quantity',
        'admits',
        'max_per_order',
        'benefits'
    ];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}
