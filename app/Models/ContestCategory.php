<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContestCategory extends Model
{
    protected $fillable = ['name'];

    public function nominees()
    {
        return $this->hasMany(Nominee::class);
    }
}
