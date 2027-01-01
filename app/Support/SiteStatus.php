<?php

namespace App\Support;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\File;

// The on/off switch for the "coming soon / maintenance" page.
// Kept in a file, so no migration is needed.
class SiteStatus
{
    public static function get(): array
    {
        $defaults = [
            'on' => false,
            'heading' => 'Coming soon',
            'message' => 'ELPO Pay launches on Monday 4 January. Sell tickets, raise money and run voting contests, all paid through M-Pesa.',
            'until' => '2027-01-04T00:00',
            'auto_open' => true,
        ];

        $path = storage_path('app/site-status.json');
        $saved = File::exists($path) ? json_decode(File::get($path), true) : [];

        return array_merge($defaults, is_array($saved) ? $saved : []);
    }

    public static function save(array $data): void
    {
        File::replace(storage_path('app/site-status.json'), json_encode($data, JSON_PRETTY_PRINT));
    }

    public static function until(array $status): ?Carbon
    {
        return $status['until'] ? Carbon::parse($status['until'], config('app.timezone')) : null;
    }

    public static function closed(): bool
    {
        $s = self::get();
        $until = self::until($s);

        return $s['on'] && ! ($s['auto_open'] && $until && $until->isPast());
    }
}
