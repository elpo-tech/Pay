<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Support\PhoneNumber;
use App\Support\Sms;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();

        return Inertia::render('profile', [
            'profile' => $user->only('first_name', 'last_name', 'email', 'phone'),
            'hasPassword' => $user->password !== null,
            'phoneVerified' => $user->phone_verified_at !== null,
            'kycLevel' => (int) $user->kyc_level,
            'pendingPhone' => Cache::get("otp:{$user->id}")['phone'] ?? null,
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'first_name' => ['required', 'string', 'max:60'],
            'last_name' => ['required', 'string', 'max:60'],
        ]);

        $request->user()->update($data + ['name' => "{$data['first_name']} {$data['last_name']}"]);

        return back()->with('success', 'Profile saved.');
    }

    public function sendCode(Request $request)
    {
        $user = $request->user();
        $request->merge(['phone' => PhoneNumber::normalize($request->input('phone'))]);

        $data = $request->validate(
            ['phone' => ['required', Rule::unique('users')->ignore($user->id)]],
            [
                'phone.required' => 'Enter a valid Kenyan number.',
                'phone.unique' => 'This number is already registered.',
            ],
        );

        if (! RateLimiter::attempt("otp-send:{$user->id}", 3, fn() => true, 600)) {
            throw ValidationException::withMessages(['phone' => 'Too many codes. Try again later.']);
        }

        $code = (string) random_int(100000, 999999);

        Cache::put("otp:{$user->id}", ['phone' => $data['phone'], 'hash' => Hash::make($code)], 300);
        RateLimiter::clear("otp-check:{$user->id}");
        /* Sms::send($data['phone'], "Your ELPO PAY code is {$code}. It expires in 5 minutes.");
        return back();*/

        $message = "Your ELPO PAY code is {$code}. It expires in 5 minutes.";

        if (config('services.otp.channel') === 'email') {
            Mail::send('emails.notice', [
                'heading' => 'Your verification code',
                'name' => $user->first_name,
                'body' => $message,
                'url' => config('app.url') . '/profile',
            ], fn($mail) => $mail->to($user->email)->subject('Your ELPO PAY code'));

            return back()->with('success', 'We emailed you a code. Check spam too.');
        }

        Sms::send($data['phone'], $message);

        return back()->with('success', 'Code sent by SMS.');
    }

    public function verifyCode(Request $request)
    {
        $request->validate(['code' => ['required', 'digits:6']]);
        $user = $request->user();
        $otp = Cache::get("otp:{$user->id}");

        // Five guesses per code.
        if (! $otp || ! RateLimiter::attempt("otp-check:{$user->id}", 5, fn() => true, 300)) {
            throw ValidationException::withMessages(['code' => 'Code expired. Request a new one.']);
        }

        if (! Hash::check($request->input('code'), $otp['hash'])) {
            throw ValidationException::withMessages(['code' => 'Wrong code.']);
        }

        $user->forceFill(['phone' => $otp['phone'], 'phone_verified_at' => now()])->save();
        Cache::forget("otp:{$user->id}");

        return back()->with('success', 'Phone number verified.');
    }

    public function kyc(Request $request)
    {
        $user = $request->user();

        if (! $user->phone_verified_at) {
            throw ValidationException::withMessages(['id_number' => 'Verify your phone number first.']);
        }

        if ($user->kyc_level >= 1) {
            return back();
        }

        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'id_number' => ['required', 'digits_between:6,10'],
        ]);

        // A fingerprint of the number, so one ID cannot be used on two accounts.
        $hash = hash_hmac('sha256', $data['id_number'], config('app.key'));

        if (DB::table('kyc_records')->where('id_number_hash', $hash)->where('user_id', '!=', $user->id)->exists()) {
            throw ValidationException::withMessages(['id_number' => 'This ID number is already in use.']);
        }

        DB::transaction(function () use ($user, $data, $hash) {
            DB::table('kyc_records')->updateOrInsert(['user_id' => $user->id], [
                'full_name' => $data['full_name'],
                'id_number' => Crypt::encryptString($data['id_number']),
                'id_number_hash' => $hash,
                'status' => 'auto_approved', // not checked by a person yet
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $user->forceFill(['kyc_level' => 1])->save();
        });

        return back()->with('success', 'Identity details saved.');
    }

    public function password(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'current_password' => $user->password ? ['required', 'current_password'] : ['nullable'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user->update(['password' => $data['password']]); // hashed by the User model

        // Sign out this account's other devices.
        DB::table('sessions')
            ->where('user_id', $user->id)
            ->where('id', '!=', $request->session()->getId())
            ->delete();

        rescue(fn() => $user->notify(new \App\Notifications\EventNotice(
            'Password changed',
            'Your password was changed. If this was not you, reset it now.',
            '/reset-password',
        )));

        return back()->with('success', 'Password saved.');
    }
}
