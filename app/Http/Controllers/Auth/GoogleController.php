<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use App\Notifications\WelcomeNotification;

class GoogleController extends Controller
{
    public function redirect()
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request)
    {
        try {
            $google = Socialite::driver('google')->user();
        } catch (\Throwable $e) {
            report($e); // the real reason goes to storage/logs/laravel.log

            return redirect('/signin')->with('error', 'Google sign-in did not work. Please try again.');
        }

        if (! $google->getEmail() || ! ($google->user['email_verified'] ?? false)) {
            return redirect('/signin')->with('error', 'Your Google email is not verified.');
        }

        $email = strtolower($google->getEmail());

        $user = User::where('google_id', $google->getId())->first()
            ?? User::where('email', $email)->first();

        if (! $user) {
            $first = $google->user['given_name'] ?? Str::before($google->getName() ?? $email, ' ');
            $last = $google->user['family_name'] ?? '';

            $user = User::create([
                'name' => trim("$first $last"),
                'first_name' => Str::limit($first, 60, ''),
                'last_name' => Str::limit($last, 60, ''),
                'email' => $email,
                'google_id' => $google->getId(),
            ]);
            $user->forceFill(['email_verified_at' => now()])->save();
            $user->refresh();
            rescue(fn() => $user->notify(new WelcomeNotification()));
        } elseif (! $user->google_id) {
            // Someone may have registered with an email that is not theirs.
            // Google has now proved who owns it, so remove the old access.
            if (! $user->email_verified_at) {
                $user->forceFill(['password' => null, 'remember_token' => null]);
                DB::table('sessions')->where('user_id', $user->id)->delete();
            }

            $user->forceFill([
                'google_id' => $google->getId(),
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        }

        if ($user->status !== 'active') {
            return redirect('/signin')->with('error', 'This account is suspended.');
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        //return redirect()->intended('/dashboard');
        return redirect()->intended(Auth::user()->role === 'admin' ? '/admin' : '/dashboard');
    }
}
