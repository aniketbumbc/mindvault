import uuid
from typing import Annotated

from fastapi import APIRouter, HTTPException, Path, Query, status
from fastapi.responses import JSONResponse
from pydantic import AwareDatetime

from app.db import SessionDep
from app.deps import CurrentUser
from app.schemas.note import (
    BookmarkUpdate,
    DrawingNoteOut,
    NoteConflict,
    NoteCreate,
    NoteKind,
    NoteOut,
    NotePage,
    NoteUpdate,
    TextNoteOut,
    TodoUpdate,
    TrashEmptied,
    Workspace,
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


@router.get(
    "",
    responses={
        400: {"description": "Invalid cursor"},
        422: {"description": "Invalid filter (e.g. `from` without a timezone)"},
    },
)
async def list_notes(
    user: CurrentUser,
    session: SessionDep,
    workspace: Annotated[
        list[Workspace] | None,
        Query(description="Repeat for both: ?workspace=work&workspace=personal"),
    ] = None,
    kind: NoteKind | None = None,
    tag: str | None = None,
    bookmarked: bool | None = None,
    created_from: Annotated[
        AwareDatetime | None,
        Query(alias="from", description="Created at or after (ISO, with timezone)"),
    ] = None,
    created_to: Annotated[
        AwareDatetime | None,
        Query(alias="to", description="Created before (ISO, with timezone)"),
    ] = None,
    cursor: Annotated[
        str | None, Query(description="next_cursor from the previous page")
    ] = None,
    limit: Annotated[int, Query(ge=1, le=notes_service.MAX_PAGE_SIZE)] = 20,
) -> NotePage:
    """Active notes, newest first, one page at a time."""
    if created_from and created_to and created_from >= created_to:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="`from` must be earlier than `to`",
        )
    try:
        notes, next_cursor = await notes_service.list_page(
            session,
            user.id,
            workspaces=workspace,
            kind=kind,
            tag=tag,
            bookmarked=bookmarked,
            created_from=created_from,
            created_to=created_to,
            cursor=cursor,
            limit=limit,
        )
    except notes_service.InvalidCursorError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid cursor"
        ) from exc
    return NotePage(notes=[to_note_out(n) for n in notes], next_cursor=next_cursor)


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
        409: {
            "model": NoteConflict,
            "description": "Changed since `updated_at` (e.g. saved in another tab)",
        },
        422: {"description": "Invalid body, or the note's kind would change"},
    },
)
async def update_note(
    note_id: uuid.UUID, data: NoteUpdate, user: CurrentUser, session: SessionDep
) -> TextNoteOut | DrawingNoteOut | JSONResponse:
    """Save a note. Send the `updated_at` you last received; if the note has
    changed since, nothing is saved and 409 returns the current version.
    `kind` must stay the same."""
    try:
        note = await notes_service.update(session, user.id, note_id, data)
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    except notes_service.NoteConflictError as exc:
        conflict = NoteConflict(
            detail="This note was changed somewhere else",
            note=to_note_out(exc.current),
        )
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content=conflict.model_dump(mode="json"),
        )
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


# --- Bookmark and to-dos (do not change updated_at) -----------------------------


@router.patch("/{note_id}/bookmark", response_model=NoteOut, responses=_NOT_FOUND)
async def set_note_bookmark(
    note_id: uuid.UUID, data: BookmarkUpdate, user: CurrentUser, session: SessionDep
) -> TextNoteOut | DrawingNoteOut:
    """Bookmark or unbookmark a note."""
    try:
        note = await notes_service.set_bookmark(
            session, user.id, note_id, data.bookmarked
        )
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()
    return to_note_out(note)


@router.patch(
    "/{note_id}/todos/{index}",
    response_model=NoteOut,
    responses={404: {"description": "No such text note, or no to-do at that index"}},
)
async def set_note_todo(
    note_id: uuid.UUID,
    index: Annotated[int, Path(ge=0, description="To-do position in the note")],
    data: TodoUpdate,
    user: CurrentUser,
    session: SessionDep,
) -> TextNoteOut | DrawingNoteOut:
    """Tick or untick a checklist item (numbered in document order from 0)."""
    try:
        note = await notes_service.set_todo(
            session, user.id, note_id, index, data.checked
        )
    except notes_service.NoteNotFoundError as exc:
        raise _not_found() from exc
    except notes_service.TodoNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="To-do not found"
        ) from exc
    await session.commit()
    return to_note_out(note)
