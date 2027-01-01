<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Support\SiteStatus;
use Illuminate\Http\Request;

// Every route to this controller must use the EnsureAdmin middleware.
class SiteStatusController extends Controller
{
    public function edit()
    {
        return view('site-status.admin', ['status' => SiteStatus::get(), 'closed' => SiteStatus::closed()]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'heading' => ['required', 'string', 'max:60'],
            'message' => ['required', 'string', 'max:500'],
            'until' => ['nullable', 'date_format:Y-m-d\TH:i'],
        ]);

        SiteStatus::save([
            ...$data,
            'until' => $data['until'] ?? null,
            'on' => $request->boolean('on'),
            'auto_open' => $request->boolean('auto_open'),
        ]);

        return back()->with('success', 'Saved.');
    }

    public function preview()
    {
        $status = SiteStatus::get();

        return view('site-status.closed', ['status' => $status, 'until' => SiteStatus::until($status)]);
    }
}
