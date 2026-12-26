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
        'map_query',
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

    public function days()
    {
        return $this->hasMany(EventDay::class);
    }

    public function mapData(): ?array
    {
        if (! $this->map_query) {
            return null;
        }

        $place = urlencode($this->map_query);
        $key = config('services.google_maps.key');

        return [
            // 'embed' => $key ? "https://www.google.com/maps/embed/v1/place?key={$key}&q={$place}" : null,
            'embed' => "https://maps.google.com/maps?q={$place}&output=embed",
            'directions' => "https://www.google.com/maps/dir/?api=1&destination={$place}",
        ];
    }
}
