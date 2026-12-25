<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PasswordController extends Controller
{
    public function request()
    {
        return inertia('auth/forgot-password');
    }

    public function email(Request $request)
    {
        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);
        $data = $request->validate(['email' => ['required', 'email']]);

        Password::sendResetLink($data);

        // Same answer either way, so strangers can't check who has an account.
        return back()->with('success', 'If that email has an account, we have sent a reset link.');
    }


    public function reset(Request $request, string $token)
    {
        return inertia('auth/reset-password', [
            'token' => $token,
            'email' => $request->query('email', ''),
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'token' => ['required'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $status = Password::reset($data, function ($user, string $password) {
            $user->forceFill([
                'password' => $password, // hashed by the User model
                'remember_token' => Str::random(60),
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();

            rescue(fn() => $user->notify(new \App\Notifications\EventNotice(
                'Password changed',
                'Your password was changed. If this was not you, reset it now.',
                '/reset-password',
            )));

            // Sign this account out everywhere else.
            DB::table('sessions')->where('user_id', $user->id)->delete();
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'password' => 'This link is invalid or has expired. Request a new one.',
            ]);
        }

        return redirect('/signin')->with('success', 'Password changed. You can now sign in.');
    }
}
