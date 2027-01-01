<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Site Status - ELPO PAY</title>
<style>
*{box-sizing:border-box}
body{max-width:520px;margin:0 auto;padding:32px 20px;font:16px/1.5 system-ui,sans-serif;color:#101828}
label{display:block;margin-top:18px;font-weight:600}
input:not([type=checkbox]),textarea{width:100%;margin-top:6px;padding:10px;border:1px solid #d0d5dd;border-radius:8px;font:inherit}
input[type=checkbox]{width:20px;height:20px;vertical-align:-4px;margin-right:8px;accent-color:#465fff}
button{margin-top:24px;padding:12px 24px;border:0;border-radius:8px;background:#465fff;color:#fff;font:inherit;cursor:pointer}
.note{padding:12px;border-radius:8px;background:#ecf3ff}
a{color:#3641f5}small{color:#667085}
</style>
</head>
<body>
<a href="{{ url('/admin') }}">Back To Admin</a>
<h1>Site Status</h1>
<p class="note">The site is now <strong>{{ $closed ? 'CLOSED to visitors' : 'OPEN' }}</strong>. As admin you always see the normal site.</p>
@if (session('success'))<p class="note" role="status">{{ session('success') }}</p>@endif
@foreach ($errors->all() as $error)<p role="alert" style="color:#b42318">{{ $error }}</p>@endforeach

<form method="post" action="{{ url('/admin/site') }}">
    @csrf
    <label><input type="checkbox" name="on" value="1" @checked($status['on'])>Close The Site And Show This Page</label>
    <label>Heading <input name="heading" maxlength="60" required value="{{ old('heading', $status['heading']) }}"></label>
    <small>For example: Coming soon, Under maintenance, Upgrading</small>
    <label>Message <textarea name="message" rows="4" maxlength="500" required>{{ old('message', $status['message']) }}</textarea></label>
    <label>Countdown Ends (Kenya Time) <input type="datetime-local" name="until" value="{{ old('until', $status['until']) }}"></label>
    <small>Leave empty for no countdown.</small>
    <label><input type="checkbox" name="auto_open" value="1" @checked($status['auto_open'])>Open The Site Automatically When The Countdown Ends</label>
    <button>Save Changes</button>
</form>
<p><a href="{{ url('/admin/site/preview') }}" target="_blank">Preview The Page</a> (save first)</p>
</body>
</html>
