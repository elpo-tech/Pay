<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $status['heading'] }} - ELPO PAY</title>
<link rel="icon" href="{{ asset('favicon.png') }}">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;500;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{--bg:#161950;min-height:100vh;min-height:100svh;background:var(--bg);color:#fff;font:300 18px/1.6 Outfit,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:32px 20px;text-align:center}
img{width:100px;height:100px}
h1{font-size:clamp(40px,9vw,72px);font-weight:700;line-height:1.05}
p{max-width:34em;white-space:pre-line;color:#c2d6ff}
.ticket{display:flex;width:min(100%,560px);background:#fff;color:#161950;border-radius:16px;padding:18px 6px;position:relative}
.ticket::before,.ticket::after{content:"";position:absolute;top:50%;width:24px;height:24px;border-radius:50%;background:var(--bg);transform:translateY(-50%)}
.ticket::before{left:-12px}.ticket::after{right:-12px}
.ticket div{flex:1;font-size:14px}
.ticket div+div{border-left:2px dashed #c2d6ff}
.ticket b{display:block;font-size:clamp(30px,9vw,56px);line-height:1.1;font-variant-numeric:tabular-nums}
footer{font-size:14px;color:#9cb9ff}
</style>
</head>
<body>
<img src="{{ asset('images/logo/logo-white.svg') }}" alt="ELPO PAY">
<h1>{{ $status['heading'] }}</h1>
<p>{{ $status['message'] }}</p>

@if ($until && $until->isFuture())
<div class="ticket" role="timer" aria-label="Time left until {{ $until->format('l j F, g:i A') }}">
    <div><b id="d">0</b>Days</div>
    <div><b id="h">00</b>Hours</div>
    <div><b id="m">00</b>Minutes</div>
    <div><b id="s">00</b>Seconds</div>
</div>
<script>
// Counts from the server's clock, so a wrong phone clock does not matter.
const end = Date.now() + {{ $until->getTimestampMs() - now()->getTimestampMs() }};
const put = (id, v) => document.getElementById(id).textContent = v;
const pad = (v) => String(v).padStart(2, "0");
function tick() {
    const t = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    put("d", Math.floor(t / 86400));
    put("h", pad(Math.floor(t / 3600) % 24));
    put("m", pad(Math.floor(t / 60) % 60));
    put("s", pad(t % 60));
    if (t === 0) {
        clearInterval(timer);
        @if ($status['auto_open'] && $status['on'])
        setTimeout(() => location.reload(), 2000);
        @endif
    }
}
const timer = setInterval(tick, 1000);
tick();
</script>
@endif

<footer>
    &copy; {{ date('Y') }} ELPO PAY. All Rights Reserved.  <a href="{{ url('/privacy') }}" style="color:inherit">PRIVACY</a>
</footer>
</body>
</html>
