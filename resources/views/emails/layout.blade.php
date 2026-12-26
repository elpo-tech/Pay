<!DOCTYPE html>
<html>

<body style="margin:0; padding:0; background:#f2f4f7; font-family:Arial, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
                    style="max-width:520px; background:#ffffff; border-radius:12px; border:1px solid #e4e7ec;">
                    <tr>
                        <td align="center" style="padding:28px 24px 8px;">
                            <img src="{{ $message->embed(public_path('images/logo/email-logo.png')) }}"
                                width="110" alt="ELPO PAY">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 32px 32px; color:#344054; font-size:15px; line-height:1.6;">
                            <h1 style="margin:0 0 16px; font-size:22px; color:#0b2a6f;">@yield('heading')</h1>
                            @yield('content')
                        </td>
                    </tr>
                </table>
                <p style="color:#98a2b3; font-size:12px;">© <script>
                        document.write(new Date().getFullYear());
                    </script> ELPO PAY. All Rights Reserved.</p>
            </td>
        </tr>
    </table>
</body>

</html>