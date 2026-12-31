"""Send email through Resend (https://resend.com/docs/api-reference/emails/send-email).

Without EMAIL_API_KEY (local development) the email is written to the server log instead,
so links such as the password reset link can be copied from the terminal.
"""

import asyncio
import json
import logging
import ssl
import urllib.error
import urllib.request

import certifi

from app.config import settings

logger = logging.getLogger(__name__)

RESEND_URL = "https://api.resend.com/emails"
TIMEOUT_SECONDS = 10

# Trusted certificates from certifi: python.org Python on macOS ships without any,
# which makes every HTTPS call fail with CERTIFICATE_VERIFY_FAILED.
_SSL_CONTEXT = ssl.create_default_context(cafile=certifi.where())


class EmailError(Exception):
    """Resend refused the email or could not be reached."""


async def send_email(*, to: str, subject: str, html: str, text: str) -> None:
    """Send one email, or log it when email isn't set up. Raises EmailError on failure."""
    if not settings.email_enabled:
        logger.warning(
            "Email not sent (EMAIL_API_KEY is empty). To: %s | Subject: %s\n%s",
            to,
            subject,
            text,
        )
        return

    payload = {
        "from": settings.email_from,
        "to": [to],
        "subject": subject,
        "html": html,
        "text": text,
    }
    # urllib is blocking: run it in a thread so the event loop stays free.
    await asyncio.to_thread(_post_to_resend, payload)


def _post_to_resend(payload: dict) -> None:
    request = urllib.request.Request(
        RESEND_URL,
        data=json.dumps(payload).encode(),
        method="POST",
        headers={
            "Authorization": f"Bearer {settings.email_api_key}",
            "Content-Type": "application/json",
            "User-Agent": "manova-api",  # Resend rejects requests without one
        },
    )
    try:
        with urllib.request.urlopen(
            request, timeout=TIMEOUT_SECONDS, context=_SSL_CONTEXT
        ) as response:
            body = json.loads(response.read() or b"{}")
            logger.info(
                "Email sent to %s (Resend id %s)", payload["to"][0], body.get("id")
            )
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode(errors="replace")[:500]
        raise EmailError(f"Resend answered {exc.code}: {detail}") from exc
    except (urllib.error.URLError, TimeoutError) as exc:
        raise EmailError(f"Could not reach Resend: {exc}") from exc
