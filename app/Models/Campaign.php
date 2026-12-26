<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Campaign extends Model
{
    use SoftDeletes;

    // Money totals and status are left out on purpose.
    protected $fillable = [
        'title', 'slug', 'category', 'story', 'beneficiary_type', 'beneficiary_name', 'county',
        'contact_phone', 'goal_cents', 'deadline', 'mode', 'amounts', 'visibility',
    ];

    protected $casts = ['deadline' => 'date', 'amounts' => 'array', 'documents' => 'array', 'approved_at' => 'datetime'];

    public function organizer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
