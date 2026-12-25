@extends('emails.layout')

@section('heading', 'Your email design works')

@section('content')
<p>Hello, this is a styled test email from ELPO Pay.</p>
<p>
    <a href="{{ config('app.url') }}"
        style="display:inline-block; background:#0b2a6f; color:#ffffff; padding:12px 22px; border-radius:8px; text-decoration:none;">
        Open ELPO Pay
    </a>
</p>
@endsection