import uuid

from fastapi import APIRouter, HTTPException, status

from app.db import SessionDep
from app.deps import CurrentUser
from app.schemas.note import (
    DrawingNoteOut,
    NoteCreate,
    NoteOut,
    NoteUpdate,
    TextNoteOut,
    TrashEmptied,
    to_note_out,
)
from app.services import notes as notes_service

router = APIRouter(prefix="/notes", tags=["notes"])

_NOT_FOUND = {404: {"description": "No such note (or it is in the trash)"}}


def _not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")


@router.post("", status_code=status.HTTP_201_CREATED, response_model=NoteOut)
async def create_note(
    data: NoteCreate, user: CurrentUser, session: SessionDep
) -> TextNoteOut | DrawingNoteOut:
    """Create a text note or a drawing."""
    note = await notes_service.create(session, user.id, data)
    await session.commit()
    return to_note_out(note)


# --- Trash ---------------------------------------------------------------------
# Declared before the /{note_id} routes, so "trash" is not read as a note id.

_NOT_IN_TRASH = {404: {"description": "No such note in the trash"}}


@router.get("/trash", response_model=list[NoteOut])
async def list_trash(
    user: CurrentUser, session: SessionDep
) -> list[TextNoteOut | DrawingNoteOut]:
    """Notes in the trash, most recently deleted first (up to 100)."""
    return [to_note_out(n) for n in await notes_service.list_trash(session, user.id)]


@router.delete("/trash")
async def empty_trash(user: CurrentUser, session: SessionDep) -> TrashEmptied:
    """Permanently delete every note in the trash."""
    deleted = await notes_service.empty_trash(session, user.id)
    await session.commit()
    return TrashEmptied(deleted=deleted)


@router.post("/{note_id}/restore", response_model=NoteOut, responses=_NOT_IN_TRASH)
async def restore_note(
    note_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> TextNoteOut | DrawingNoteOut:
    """Move a note back from the trash, to its original place in the timeline."""
    try:
        note = await notes_service.restore(session, user.id, note_id)
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()
    return to_note_out(note)


@router.delete(
    "/{note_id}/forever",
    status_code=status.HTTP_204_NO_CONTENT,
    responses=_NOT_IN_TRASH,
)
async def delete_note_forever(
    note_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> None:
    """Permanently delete one note. It must be in the trash first."""
    try:
        await notes_service.delete_forever(session, user.id, note_id)
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()


# --- Single notes ----------------------------------------------------------------


@router.get("/{note_id}", response_model=NoteOut, responses=_NOT_FOUND)
async def get_note(
    note_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> TextNoteOut | DrawingNoteOut:
    try:
        note = await notes_service.get(session, user.id, note_id)
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    return to_note_out(note)


@router.put(
    "/{note_id}",
    response_model=NoteOut,
    responses={
        **_NOT_FOUND,
        422: {"description": "Invalid body, or the note's kind would change"},
    },
)
async def update_note(
    note_id: uuid.UUID, data: NoteUpdate, user: CurrentUser, session: SessionDep
) -> TextNoteOut | DrawingNoteOut:
    """Save a note. `kind` must stay the same."""
    try:
        note = await notes_service.update(session, user.id, note_id, data)
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    except notes_service.NoteKindChangeError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="A note's kind cannot be changed",
        ) from exc
    await session.commit()
    return to_note_out(note)


@router.delete(
    "/{note_id}", status_code=status.HTTP_204_NO_CONTENT, responses=_NOT_FOUND
)
async def delete_note(
    note_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> None:
    """Move a note to the trash (restorable for 30 days)."""
    try:
        await notes_service.trash(session, user.id, note_id)
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()
