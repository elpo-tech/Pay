<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Contest extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'title', 'slug', 'description', 'rules', 'starts_at', 'ends_at',
        'mode', 'price_cents', 'fee_mode', 'results', 'visibility',
    ];

    protected $casts = [
        'starts_at' => 'datetime', 'ends_at' => 'datetime',
        'finalized_at' => 'datetime', 'final_results' => 'array',
    ];

    public function categories()
    {
        return $this->hasMany(ContestCategory::class);
    }

    public function nominees()
    {
        return $this->hasMany(Nominee::class);
    }

    public function organizer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
