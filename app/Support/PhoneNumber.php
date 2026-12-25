<?php

namespace App\Support;

final class PhoneNumber
{
    /**
     * Turns what a person typed into 2547XXXXXXXX or 2541XXXXXXXX.
     * Returns null when it is not a valid Kenyan mobile number.
     *
     * Accepted: 0712 345 678, 0112345678, 712345678, +254712345678, 254712345678
     */
    public static function normalize(?string $input): ?string
    {
        $digits = preg_replace('/\D+/', '', (string) $input);

        if ($digits === null || $digits === '') {
            return null;
        }

        if (str_starts_with($digits, '2540') && strlen($digits) === 13) {
            // +254 0712 345 678 (extra zero)
            $digits = '254'.substr($digits, 4);
        } elseif (str_starts_with($digits, '254') && strlen($digits) === 12) {
            // already in the right shape
        } elseif (str_starts_with($digits, '0') && strlen($digits) === 10) {
            $digits = '254'.substr($digits, 1);
        } elseif (strlen($digits) === 9) {
            $digits = '254'.$digits;
        } else {
            return null;
        }

        return preg_match('/^254[17]\d{8}$/', $digits) === 1 ? $digits : null;
    }

    /** 254712345678 becomes 0712 345 678, for showing back to the person. */
    public static function display(string $phone): string
    {
        return '0'.substr($phone, 3, 3).' '.substr($phone, 6, 3).' '.substr($phone, 9, 3);
    }
}
