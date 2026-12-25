<?php

namespace App\Support;

use Illuminate\Support\Facades\Log;

class Sms
{
    public static function send(string $phone, string $message): void
    {
        // Replace with a real SMS provider before going live.
        if (app()->isProduction()) {
            throw new \RuntimeException('No SMS provider set up.');
        }

        Log::info("SMS to {$phone}: {$message}");
    }
}
