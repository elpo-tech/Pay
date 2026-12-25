<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class WelcomeNotification extends Notification
{
    public function via(object $notifiable): array
    {
        return ['database', 'mail']; // we add the dashboard bell in the next step
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Welcome to ELPO PAY')
            ->view('emails.welcome', ['name' => $notifiable->first_name]);
    }


    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Welcome to ELPO PAY',
            'message' => 'Your account is ready. We are glad to have you.',
        ];
    }
}
