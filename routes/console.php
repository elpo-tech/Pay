<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('app:make-admin', function () {
    $email = strtolower(trim((string) $this->ask('Admin email')));
    $first = $this->ask('First name');
    $last = $this->ask('Last name');
    $password = (string) $this->secret('Password (at least 8 characters)');

    if (! filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
        return $this->error('Invalid email or password too short.');
    }

    \App\Models\User::firstOrNew(['email' => $email])->forceFill([
        'name' => "$first $last",
        'first_name' => $first,
        'last_name' => $last,
        'password' => $password, // the User model hashes it
        'role' => 'admin',
        'status' => 'active',
    ])->save();

    $this->info("Admin ready: $email");
});
