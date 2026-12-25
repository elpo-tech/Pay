<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashController extends Controller
{
    public function index()
    {
        return Inertia::render('main/dashboard/home');
    }

    public function admin()
    {
        return Inertia::render('admin/home', [
            'stats' => [
                'organizers' => User::where('role', 'organizer')->count(),
                'newThisWeek' => User::where('role', 'organizer')
                    ->where('created_at', '>=', now()->subWeek())
                    ->count(),
            ],
        ]);
    }

    public function readNotifications(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return back();
    }

    public function soon()
    {
        return Inertia::render('coming-soon');
    }
}
