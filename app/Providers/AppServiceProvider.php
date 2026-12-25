<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ResetPassword::toMailUsing(function ($user, string $token) {
            $url = config('app.url') . '/reset-password/' . $token . '?email=' . urlencode($user->email);

            return (new MailMessage)
                ->subject('Reset your ELPO PAY password')
                ->view('emails.reset-password', ['url' => $url, 'name' => $user->first_name]);
        });
    }
}
