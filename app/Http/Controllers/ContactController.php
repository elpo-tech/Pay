<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Notifications\EventNotice;
use App\Support\PhoneNumber;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function show()
    {
        return inertia('site/contact');
    }

    public function send(Request $request)
    {
        // A hidden box that people never see. Only bots fill it in.
        if ($request->filled('website')) {
            return back()->with('success', 'Thank you. Your message has been sent.');
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'topic' => ['required', 'in:Tickets,Fund,Vote,Payments,My account,Other'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $phone = PhoneNumber::normalize($data['phone'] ?? '') ?? ($data['phone'] ?? 'no phone');
        $text = "From {$data['name']} ({$data['email']}, {$phone}): {$data['message']}";

        // Admins get it on the bell and by email.
        User::where('role', 'admin')->get()->each(fn($admin) => rescue(fn() => $admin->notify(
            new EventNotice("Contact: {$data['topic']}", $text)
        )));

        return back()->with('success', 'Thank you. Your message has been sent.');
    }
}
