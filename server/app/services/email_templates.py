"""Branded email templates (HTML + plain text).

Email clients (Gmail, Outlook, Apple Mail) support little CSS, so the HTML uses tables
and inline styles only. Every value from users is escaped.
"""

from html import escape

from app.config import settings

# Brand colours (client/src/app/globals.css)
NAVY = "#080226"  # behind the logo, same as the app icon
BLUE = "#4b8dff"
CYAN = "#1fe0f5"
VIOLET = "#7b5cff"
INK = "#14181f"
INK_2 = "#4a5160"
INK_3 = "#7b8290"
PAGE = "#eef0f7"

FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"


def _layout(*, preheader: str, body: str) -> str:
    """Shared frame: hidden preview text, navy header with the logo, white card, footer."""
    app_url = settings.app_url.rstrip("/")
    # Public URL even for local emails: mail apps can't load images from localhost.
    logo = f"{settings.email_assets_url.rstrip('/')}/icons/icon-192.png"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Manova</title>
</head>
<body style="margin:0;padding:0;background:{PAGE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">{escape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{PAGE};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
        <tr>
          <td style="background:{NAVY};border-radius:20px 20px 0 0;padding:28px 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="vertical-align:middle;">
                  <img src="{escape(logo)}" width="44" height="44" alt="Manova" style="display:block;border:0;border-radius:12px;">
                </td>
                <td style="vertical-align:middle;padding-left:12px;font-family:{FONT};">
                  <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em;color:#ffffff;">Manova</div>
                  <div style="font-size:12px;color:{CYAN};">your AI brain</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;border-radius:0 0 20px 20px;padding:32px;font-family:{FONT};color:{INK};">
            {body}
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:20px 16px;font-family:{FONT};font-size:12px;line-height:18px;color:{INK_3};">
            Manova · <a href="{escape(app_url)}" style="color:{INK_3};text-decoration:underline;">{escape(app_url.removeprefix("https://").removeprefix("http://"))}</a><br>
            You're getting this email because of activity on your Manova account.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>"""


def _button(label: str, href: str) -> str:
    """Brand gradient button; Outlook ignores gradients and shows the solid blue."""
    return f"""<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
  <tr>
    <td style="border-radius:12px;background:{BLUE};background-image:linear-gradient(135deg,{CYAN},{BLUE} 50%,{VIOLET});">
      <a href="{escape(href)}" style="display:inline-block;padding:14px 28px;font-family:{FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px;">{escape(label)}</a>
    </td>
  </tr>
</table>"""


def password_reset_email(*, name: str, link: str, minutes: int) -> tuple[str, str, str]:
    """(subject, html, text) for the forgot-password email."""
    subject = "Reset your Manova password"
    preheader = f"Choose a new password. This link expires in {minutes} minutes."

    p = f"margin:0 0 16px;font-size:15px;line-height:24px;color:{INK_2};"
    body = f"""<h1 style="margin:0 0 16px;font-size:22px;line-height:30px;font-weight:700;letter-spacing:-0.01em;color:{INK};">Reset your password</h1>
<p style="{p}">Hi {escape(name)},</p>
<p style="{p}">Someone asked to reset the password for your Manova account. Click the button to choose a new one.</p>
{_button("Reset password", link)}
<p style="{p}">This link expires in <strong style="color:{INK};">{minutes} minutes</strong> and works once. After you change your password, you'll be logged out on all devices.</p>
<p style="margin:0 0 8px;font-size:13px;line-height:20px;color:{INK_3};">Button not working? Copy this link into your browser:</p>
<p style="margin:0 0 24px;font-size:13px;line-height:20px;word-break:break-all;"><a href="{escape(link)}" style="color:{BLUE};">{escape(link)}</a></p>
<p style="margin:0;padding-top:16px;border-top:1px solid #e6e8ef;font-size:13px;line-height:20px;color:{INK_3};">Didn't ask for this? You can ignore this email: your password stays the same.</p>"""

    text = (
        f"Reset your Manova password\n\n"
        f"Hi {name},\n\n"
        f"Someone asked to reset the password for your Manova account.\n"
        f"Open this link to choose a new one:\n\n"
        f"{link}\n\n"
        f"The link expires in {minutes} minutes and works once. After you change your\n"
        f"password, you'll be logged out on all devices.\n\n"
        f"Didn't ask for this? You can ignore this email: your password stays the same.\n\n"
        f"Manova · {settings.app_url}\n"
    )
    return subject, _layout(preheader=preheader, body=body), text
