<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payout extends Model
{
    protected $fillable = ['user_id', 'amount_cents', 'phone', 'status', 'mpesa_receipt', 'note', 'handled_by'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
