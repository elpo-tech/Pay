@extends('emails.layout')

@section('heading', $heading)

@section('content')
<p>Hello {{ $name }},</p>
<p>{{ $body }}</p>
<p><a href="{{ $url }}" style="display:inline-block; background:#0b2a6f; color:#ffffff; padding:12px 22px; border-radius:8px; text-decoration:none;">Open ELPO Pay</a></p>
@endsection