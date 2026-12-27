<?php

namespace App\Support;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class Sms
{
    public static function send(string $phone, string $message): void
    {
        // For local work: write the message to the log instead of paying for it.
        if (config('services.sms.driver') !== 'hostpinnacle') {
            if (app()->isProduction()) {
                throw new \RuntimeException('No SMS provider set up.');
            }

            Log::info("SMS to {$phone}: {$message}");

            return;
        }

        $config = config('services.sms');

        try {
            $response = Http::asForm()
                ->timeout(15)
                ->withHeaders(['apikey' => (string) $config['api_key']])
                ->post('https://smsportal.hostpinnacle.co.ke/SMSApi/send', array_filter([
                    'userid' => $config['user_id'],
                    'password' => $config['password'],
                    'sendMethod' => 'quick',
                    'mobile' => $phone,
                    'msg' => $message,
                    'senderid' => $config['sender_id'],
                    'msgType' => 'text',
                    'duplicatecheck' => 'true',
                    'output' => 'json',
                ]));

            $sent = $response->successful()
                && strtolower((string) $response->json('status', 'success')) === 'success';
            $detail = $response->body();
        } catch (\Throwable $e) {
            $sent = false;
            $detail = $e->getMessage();
        }

        if (! $sent) {
            // The message is not logged, because it may hold a login code.
            Log::error("SMS to {$phone} failed: {$detail}");

            throw ValidationException::withMessages(['phone' => 'We could not send the SMS. Please try again.']);
        }
    }
}
