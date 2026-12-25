<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GateStaff extends Model
{
    protected $table = 'gate_staff';

    protected $fillable = ['event_id', 'name', 'phone', 'token'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}
