"""Notes business logic. Every query is scoped to one user.

Functions flush but do not commit: the router commits once per request.
A note that belongs to another user, or is in the trash, is "not found".
"""

import base64
import binascii
import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import ColumnElement, Select, delete, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Note
from app.schemas.note import NoteCreate, NoteUpdate, TextNoteCreate
from app.services.note_content import plain_text_from_doc, set_checklist_item

TRASH_RETENTION_DAYS = 30
MAX_PAGE_SIZE = 100

# --- Errors and helpers -------------------------------------------------------


class NoteNotFoundError(Exception):
    """No such note for this user (or it is in / not in the trash, as required)."""


class NoteKindChangeError(Exception):
    """An update tried to turn a text note into a drawing or the reverse."""


class TodoNotFoundError(Exception):
    """The note has no checklist item with that index."""


class InvalidCursorError(Exception):
    """The ?cursor= value was not produced by this API."""


class NoteConflictError(Exception):
    """The note changed since the client loaded it (e.g. saved in another tab)."""

    def __init__(self, current: Note) -> None:
        super().__init__("note was changed by another save")
        self.current = current


def _to_ms(value: datetime) -> datetime:
    return value.replace(microsecond=value.microsecond // 1000 * 1000)


def _same_moment(a: datetime, b: datetime) -> bool:
    # Millisecond precision: JavaScript Date drops microseconds, so a timestamp
    # that went through `new Date()` on the client must still match.
    return _to_ms(a) == _to_ms(b)


def _now() -> datetime:
    return datetime.now(UTC)


def encode_cursor(note: Note) -> str:
    """Opaque cursor for "notes older than this one" (created_at, then id)."""
    raw = f"{note.created_at.isoformat()}|{note.id}"
    return base64.urlsafe_b64encode(raw.encode()).decode()


def decode_cursor(cursor: str) -> tuple[datetime, uuid.UUID]:
    try:
        created_at, note_id = base64.urlsafe_b64decode(cursor).decode().split("|")
        return datetime.fromisoformat(created_at), uuid.UUID(note_id)
    except (binascii.Error, UnicodeDecodeError, ValueError) as exc:
        raise InvalidCursorError from exc


def _fill_from_input(note: Note, data: NoteCreate | NoteUpdate) -> None:
    """Copy the editable fields; build plain_text on the server."""
    note.workspace = data.workspace
    note.title = data.title
    note.tags = data.tags  # text notes and drawings both have tags
    if isinstance(data, TextNoteCreate):  # TextNoteUpdate is a subclass
        note.content = data.content
        note.plain_text = plain_text_from_doc(data.content)
    else:
        note.content = data.scene
        note.plain_text = ""


def _active(user_id: uuid.UUID) -> Select[tuple[Note]]:
    return select(Note).where(Note.user_id == user_id, Note.deleted_at.is_(None))


def note_filters(
    user_id: uuid.UUID,
    *,
    workspaces: list[str] | None = None,
    kind: str | None = None,
    tag: str | None = None,
    bookmarked: bool | None = None,
) -> list[ColumnElement[bool]]:
    """WHERE conditions for the user's active notes, shared by lists and stats."""
    conditions: list[ColumnElement[bool]] = [
        Note.user_id == user_id,
        Note.deleted_at.is_(None),
    ]
    if workspaces:
        conditions.append(Note.workspace.in_(workspaces))
    if kind:
        conditions.append(Note.kind == kind)
    if tag:
        conditions.append(Note.tags.contains([tag.strip().lstrip("#").lower()]))
    if bookmarked is not None:
        conditions.append(Note.bookmarked.is_(bookmarked))
    return conditions


def _trashed(user_id: uuid.UUID) -> Select[tuple[Note]]:
    return select(Note).where(Note.user_id == user_id, Note.deleted_at.is_not(None))


async def _get_one(session: AsyncSession, query: Select[tuple[Note]]) -> Note:
    note = await session.scalar(query)
    if note is None:
        raise NoteNotFoundError
    return note


# --- Single notes -------------------------------------------------------------


async def create(session: AsyncSession, user_id: uuid.UUID, data: NoteCreate) -> Note:
    note = Note(user_id=user_id, kind=data.kind, bookmarked=False)
    _fill_from_input(note, data)
    session.add(note)
    await session.flush()
    await session.refresh(note)  # load created_at / updated_at set by the database
    return note


async def get(session: AsyncSession, user_id: uuid.UUID, note_id: uuid.UUID) -> Note:
    return await _get_one(session, _active(user_id).where(Note.id == note_id))


async def update(
    session: AsyncSession, user_id: uuid.UUID, note_id: uuid.UUID, data: NoteUpdate
) -> Note:
    # Row lock: concurrent saves of one note run one after the other.
    note = await _get_one(
        session, _active(user_id).where(Note.id == note_id).with_for_update()
    )
    if note.kind != data.kind:
        raise NoteKindChangeError
    # Save conflict: the client must send the updated_at it last saw.
    if not _same_moment(data.updated_at, note.updated_at):
        raise NoteConflictError(note)

    _fill_from_input(note, data)
    note.updated_at = _now()
    await session.flush()
    return note


# --- Lists --------------------------------------------------------------------


async def list_page(
    session: AsyncSession,
    user_id: uuid.UUID,
    *,
    workspaces: list[str] | None = None,
    kind: str | None = None,
    tag: str | None = None,
    bookmarked: bool | None = None,
    created_from: datetime | None = None,
    created_to: datetime | None = None,
    cursor: str | None = None,
    limit: int = 20,
) -> tuple[list[Note], str | None]:
    """Active notes, newest first. Returns (notes, next_cursor or None)."""
    limit = max(1, min(limit, MAX_PAGE_SIZE))
    query = select(Note).where(
        *note_filters(
            user_id, workspaces=workspaces, kind=kind, tag=tag, bookmarked=bookmarked
        )
    )
    if created_from:
        query = query.where(Note.created_at >= created_from)
    if created_to:
        query = query.where(Note.created_at < created_to)
    if cursor:
        before = decode_cursor(cursor)
        query = query.where(tuple_(Note.created_at, Note.id) < before)

    query = query.order_by(Note.created_at.desc(), Note.id.desc()).limit(limit + 1)
    notes = list(await session.scalars(query))

    has_more = len(notes) > limit
    notes = notes[:limit]
    return notes, (encode_cursor(notes[-1]) if has_more else None)


# --- Bookmark and to-dos ------------------------------------------------------
# Neither changes updated_at: bookmarking or ticking from Home must not move the
# note into "recently edited" or cause a save conflict in an open editor.


async def set_bookmark(
    session: AsyncSession, user_id: uuid.UUID, note_id: uuid.UUID, bookmarked: bool
) -> Note:
    note = await get(session, user_id, note_id)
    note.bookmarked = bookmarked
    await session.flush()
    return note


async def set_todo(
    session: AsyncSession,
    user_id: uuid.UUID,
    note_id: uuid.UUID,
    index: int,
    checked: bool,
) -> Note:
    note = await _get_one(
        session,
        _active(user_id)
        .where(Note.id == note_id, Note.kind == "text")
        .with_for_update(),
    )
    try:
        note.content = set_checklist_item(note.content, index, checked)
    except IndexError as exc:
        raise TodoNotFoundError from exc
    await session.flush()
    return note


# --- Trash --------------------------------------------------------------------


async def trash(session: AsyncSession, user_id: uuid.UUID, note_id: uuid.UUID) -> None:
    note = await get(session, user_id, note_id)
    note.deleted_at = _now()
    await session.flush()


async def restore(
    session: AsyncSession, user_id: uuid.UUID, note_id: uuid.UUID
) -> Note:
    """Back from the trash; keeps created_at, so it returns to its timeline spot."""
    note = await _get_one(session, _trashed(user_id).where(Note.id == note_id))
    note.deleted_at = None
    await session.flush()
    return note


async def list_trash(
    session: AsyncSession, user_id: uuid.UUID, limit: int = MAX_PAGE_SIZE
) -> list[Note]:
    """Trashed notes, most recently deleted first."""
    query = (
        _trashed(user_id)
        .order_by(Note.deleted_at.desc(), Note.id.desc())
        .limit(max(1, min(limit, MAX_PAGE_SIZE)))
    )
    return list(await session.scalars(query))


async def delete_forever(
    session: AsyncSession, user_id: uuid.UUID, note_id: uuid.UUID
) -> None:
    """Permanently delete one note. Only allowed for a note already in the trash."""
    result = await session.execute(
        delete(Note).where(
            Note.id == note_id,
            Note.user_id == user_id,
            Note.deleted_at.is_not(None),
        )
    )
    if result.rowcount == 0:
        raise NoteNotFoundError


async def empty_trash(session: AsyncSession, user_id: uuid.UUID) -> int:
    """Permanently delete all of the user's trashed notes. Returns how many."""
    result = await session.execute(
        delete(Note).where(Note.user_id == user_id, Note.deleted_at.is_not(None))
    )
    return result.rowcount


async def purge_expired_trash(session: AsyncSession) -> int:
    """All users: delete notes trashed more than TRASH_RETENTION_DAYS ago."""
    cutoff = _now() - timedelta(days=TRASH_RETENTION_DAYS)
    result = await session.execute(delete(Note).where(Note.deleted_at < cutoff))
    return result.rowcount
