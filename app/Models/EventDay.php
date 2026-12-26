<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventDay extends Model
{
    protected $fillable = ['date', 'capacity'];

    protected $casts = ['date' => 'date'];
}
