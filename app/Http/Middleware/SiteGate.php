<?php

namespace App\Http\Middleware;

use App\Support\SiteStatus;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SiteGate
{
    // Pages that keep working while the site is closed.
    private const OPEN = [
        'payments/callback/*', // M-Pesa must always reach us
        'scan/*',              // gate staff at a running event
        'signin', 'logout', 'auth/google/*', 'reset-password*', 'new-password', // so you can get in
        'terms', 'privacy', 'cookies',
    ];

    public function handle(Request $request, Closure $next)
    {
        if ($request->is(...self::OPEN) || $request->user()?->role === 'admin' || ! SiteStatus::closed()) {
            return $next($request);
        }

        // Someone already browsing the app: force a full reload so they see the page properly.
        if ($request->header('X-Inertia')) {
            return Inertia::location($request->isMethod('GET') ? $request->fullUrl() : url('/'));
        }

        $status = SiteStatus::get();

        if ($request->expectsJson()) {
            return response()->json(['message' => $status['message']], 503);
        }

        return response()
            ->view('site-status.closed', ['status' => $status, 'until' => SiteStatus::until($status)], 503)
            ->header('Retry-After', '3600')
            ->header('Cache-Control', 'no-store');
    }
}
