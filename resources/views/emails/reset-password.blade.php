@extends('emails.layout')

@section('heading', 'Reset your password')

@section('content')
<p>Hello {{ $name }},</p>
<p>Click below to choose a new password. The link expires in 60 minutes.</p>
<p><a href="{{ $url }}" style="display:inline-block; background:#0b2a6f; color:#ffffff; padding:12px 22px; border-radius:8px; text-decoration:none;">Reset password</a></p>
<p>If you didn't ask for this, you can ignore this email.</p>
@endsection