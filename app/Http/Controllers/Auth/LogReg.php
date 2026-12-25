<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\PhoneNumber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use App\Notifications\WelcomeNotification;

class LogReg extends Controller
{
    public function signin()
    {
        return inertia('auth/login');
    }

    public function signup()
    {
        return inertia('auth/register');
    }

    /**
     * Create a new organizer account, then log them in.
     */
    public function register(Request $request)
    {
        // Tidy what was typed before checking it.
        $request->merge([
            'first_name' => trim((string) $request->input('first_name')),
            'last_name' => trim((string) $request->input('last_name')),
            'email' => strtolower(trim((string) $request->input('email'))),
            // 0712 345 678, +254712345678 and so on all become 254712345678
            'phone' => PhoneNumber::normalize($request->input('phone'))
                ?? trim((string) $request->input('phone')),
        ]);

        $data = $request->validate([
            'first_name' => ['required', 'string', 'max:60'],
            'last_name' => ['required', 'string', 'max:60'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'regex:/^254[17]\d{8}$/', 'unique:users,phone'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'terms' => ['accepted'],
        ], [
            'first_name.required' => 'First name is required.',
            'last_name.required' => 'Last name is required.',
            'email.unique' => 'An account with this email already exists. Try signing in.',
            'phone.required' => 'Phone number is required.',
            'phone.regex' => 'Enter a valid Kenyan number, for example 0712 345 678.',
            'phone.unique' => 'This phone number is already registered.',
            'password.min' => 'Password must be at least 8 characters.',
            'password.confirmed' => 'Passwords do not match.',
            'terms.accepted' => 'You must agree to the Terms and Conditions.',
        ]);

        // role, status and kyc_level are not set here on purpose:
        // the database gives every new account role "organizer".
        $user = User::create([
            'name' => $data['first_name'] . ' ' . $data['last_name'],
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'password' => $data['password'], // hashed automatically by the User model
        ]);

        // Load the values the database filled in itself (role, status...).
        $user->refresh();
        rescue(fn() => $user->notify(new WelcomeNotification()));
        // "true" keeps them logged in until they log out.
        Auth::login($user, true);
        $request->session()->regenerate();



        return redirect('/dashboard')
            ->with('success', 'Registration successful. Welcome to ELPO Pay, ' . $user->first_name . '!');
    }

    public function login(Request $request): RedirectResponse
    {
        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);

        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        // Block password guessing: 5 wrong tries, then wait.
        $key = 'login|' . $data['email'] . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages([
                'email' => 'Too many attempts. Try again in ' . RateLimiter::availableIn($key) . ' seconds.',
            ]);
        }

        // 'status' stops suspended accounts from getting in.
        // with these no need to click the remeber button it is obvios 
        //"if (! Auth::attempt($data + ['status' => 'active'], true)) {"

        if (! Auth::attempt($data + ['status' => 'active'], $request->boolean('remember'))) {
            RateLimiter::hit($key, 60);

            throw ValidationException::withMessages([
                'email' => 'Wrong email or password.',
            ]);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();

        //return redirect()->intended('/dashboard');
        return redirect()->intended(Auth::user()->role === 'admin' ? '/admin' : '/dashboard');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
