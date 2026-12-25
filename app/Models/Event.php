<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Event extends Model
{

    use SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'category',
        'description',
        'starts_at',
        'ends_at',
        'venue',
        'address',
        'poster_path',
        'visibility',
        'fee_mode',
    ];

    protected $casts = ['starts_at' => 'datetime', 'ends_at' => 'datetime'];

    public function ticketTypes()
    {
        return $this->hasMany(TicketType::class);
    }

    public function organizer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
