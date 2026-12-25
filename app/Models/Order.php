<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = ['event_id', 'reference', 'name', 'phone', 'email', 'total_cents', 'status'];

    public function event()
    {
        return $this->belongsTo(Event::class)->withTrashed();
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }
}
