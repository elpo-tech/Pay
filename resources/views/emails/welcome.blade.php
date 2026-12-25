@extends('emails.layout')

@section('heading', 'Welcome to ELPO PAY')

@section('content')
<p>Hello {{ $name }},</p>
<p>Your account is ready. With ELPO PAY you can sell event tickets, raise money and run voting contests, paid through M-Pesa.</p>
<p><a href="{{ config('app.url') }}/dashboard" style="display:inline-block; background:#0b2a6f; color:#ffffff; padding:12px 22px; border-radius:8px; text-decoration:none;">Go to dashboard</a></p>
@endsection