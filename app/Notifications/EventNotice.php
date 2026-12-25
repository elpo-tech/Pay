<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EventNotice extends Notification
{
    public function __construct(
        private string $title,
        private string $message,
        private string $path = '/dashboard',
    ) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail']; // bell first, so it is saved even if email fails
    }

    public function toArray(object $notifiable): array
    {
        return ['title' => $this->title, 'message' => $this->message];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->title)
            ->view('emails.notice', [
                'heading' => $this->title,
                'body' => $this->message,
                'name' => $notifiable->first_name,
                'url' => config('app.url') . $this->path,
            ]);
    }
}
