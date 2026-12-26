<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Nominee extends Model
{
    // votes_count is left out on purpose: only the voting code may change it.
    protected $fillable = ['contest_id', 'contest_category_id', 'name', 'code', 'bio', 'photo_path'];
}
