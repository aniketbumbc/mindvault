"""Background job: permanently delete notes trashed more than 30 days ago.

Runs once when the server starts, then every 24 hours. Safe to run from more
than one server process at once (the delete is idempotent).
"""

import asyncio
import logging

from app.db import SessionLocal
from app.services.notes import TRASH_RETENTION_DAYS, purge_expired_trash

logger = logging.getLogger(__name__)

CLEANUP_INTERVAL_SECONDS = 24 * 60 * 60


async def purge_trash_once() -> int:
    async with SessionLocal() as session:
        deleted = await purge_expired_trash(session)
        await session.commit()
    if deleted:
        logger.info(
            "Trash cleanup: deleted %d notes older than %d days",
            deleted,
            TRASH_RETENTION_DAYS,
        )
    return deleted


async def run_trash_cleanup(interval: float = CLEANUP_INTERVAL_SECONDS) -> None:
    """Loop until cancelled (on server shutdown). Errors are logged, not raised."""
    while True:
        try:
            await purge_trash_once()
        except Exception:
            logger.exception("Trash cleanup failed; will retry next run")
        await asyncio.sleep(interval)
