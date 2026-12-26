<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

// Talks to Safaricom's Daraja API.
class Mpesa
{
    // Sends the PIN prompt. Returns the CheckoutRequestID.
    public function stkPush(string $phone, int $shillings, string $reference): string
    {
        $response = $this->client()->post('/mpesa/stkpush/v1/processrequest', $this->signed() + [
            'TransactionType' => 'CustomerPayBillOnline',
            'Amount' => $shillings,
            'PartyA' => $phone,
            'PartyB' => config('services.mpesa.shortcode'),
            'PhoneNumber' => $phone,
            'CallBackURL' => config('services.mpesa.callback_url') . '/payments/callback/' . config('services.mpesa.callback_secret'),
            'AccountReference' => $reference,
            'TransactionDesc' => 'Tickets',
        ])->throw();

        return $response->json('CheckoutRequestID') ?? throw new \RuntimeException($response->body());
    }

    // Result code of a payment, or null while it is still unknown.
    public function query(string $checkoutRequestId): ?string
    {
        $response = $this->client()->post('/mpesa/stkpushquery/v1/query', $this->signed() + [
            'CheckoutRequestID' => $checkoutRequestId,
        ]);

        $code = $response->json('ResultCode');

        return $code === null || (string) $code === '4999' ? null : (string) $code;
    }

    private function signed(): array
    {
        $shortcode = config('services.mpesa.shortcode');
        $timestamp = now('Africa/Nairobi')->format('YmdHis');

        return [
            'BusinessShortCode' => $shortcode,
            'Password' => base64_encode($shortcode . config('services.mpesa.passkey') . $timestamp),
            'Timestamp' => $timestamp,
        ];
    }

    private function client(): PendingRequest
    {
        $base = config('services.mpesa.base_url');

        $token = Cache::remember('mpesa-token', 3000, fn () => Http::withBasicAuth(
            config('services.mpesa.key'),
            config('services.mpesa.secret'),
        )->timeout(20)->get("{$base}/oauth/v1/generate?grant_type=client_credentials")->throw()->json('access_token'));

        return Http::baseUrl($base)->withToken($token)->asJson()->timeout(20);
    }
}
