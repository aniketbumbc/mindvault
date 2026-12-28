"""Personal lists and their items: /lists. Every query is filtered by the logged-in user."""

import uuid

from fastapi import APIRouter, HTTPException, Response, status

from app.db import SessionDep
from app.deps import CurrentUser
from app.schemas.personal_list import (
    ItemsCleared,
    ListIn,
    ListItemCreate,
    ListItemOut,
    ListItemUpdate,
    ListOut,
)
from app.services import lists as lists_service

router = APIRouter(prefix="/lists", tags=["lists"])

_LIST_NOT_FOUND = {404: {"description": "No such list"}}
_ITEM_NOT_FOUND = {404: {"description": "No such list, or no such item in it"}}


def _list_not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="List not found")


def _item_not_found() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_404_NOT_FOUND, detail="List item not found"
    )


# --- Lists -----------------------------------------------------------------------


@router.get("", response_model=list[ListOut])
async def list_lists(user: CurrentUser, session: SessionDep) -> list[ListOut]:
    """All of the user's lists in creation order, each with its items (newest first)."""
    lists = await lists_service.list_lists(session, user.id)
    return [ListOut.model_validate(lst) for lst in lists]


@router.post("", status_code=status.HTTP_201_CREATED, response_model=ListOut)
async def create_list(data: ListIn, user: CurrentUser, session: SessionDep) -> ListOut:
    lst = await lists_service.create(session, user.id, data.name)
    await session.commit()
    return ListOut.model_validate(lst)


@router.patch("/{list_id}", response_model=ListOut, responses=_LIST_NOT_FOUND)
async def rename_list(
    list_id: uuid.UUID, data: ListIn, user: CurrentUser, session: SessionDep
) -> ListOut:
    try:
        lst = await lists_service.rename(session, user.id, list_id, data.name)
    except lists_service.ListNotFoundError as exc:
        raise _list_not_found() from exc
    await session.commit()
    return ListOut.model_validate(lst)


@router.delete(
    "/{list_id}", status_code=status.HTTP_204_NO_CONTENT, responses=_LIST_NOT_FOUND
)
async def delete_list(
    list_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> Response:
    """Delete the list and all of its items."""
    try:
        await lists_service.delete(session, user.id, list_id)
    except lists_service.ListNotFoundError as exc:
        raise _list_not_found() from exc
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Items -----------------------------------------------------------------------
# "/items/ticked" is registered before "/items/{item_id}" so it is never read as an id.


@router.post(
    "/{list_id}/items",
    status_code=status.HTTP_201_CREATED,
    response_model=ListItemOut,
    responses=_LIST_NOT_FOUND,
)
async def add_item(
    list_id: uuid.UUID, data: ListItemCreate, user: CurrentUser, session: SessionDep
) -> ListItemOut:
    try:
        item = await lists_service.add_item(session, user.id, list_id, data.text)
    except lists_service.ListNotFoundError as exc:
        raise _list_not_found() from exc
    await session.commit()
    return ListItemOut.model_validate(item)


@router.delete(
    "/{list_id}/items/ticked", response_model=ItemsCleared, responses=_LIST_NOT_FOUND
)
async def clear_ticked(
    list_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> ItemsCleared:
    """ "Clear ticked": delete every ticked item in the list."""
    try:
        deleted = await lists_service.clear_ticked(session, user.id, list_id)
    except lists_service.ListNotFoundError as exc:
        raise _list_not_found() from exc
    await session.commit()
    return ItemsCleared(deleted=deleted)


@router.patch(
    "/{list_id}/items/{item_id}", response_model=ListItemOut, responses=_ITEM_NOT_FOUND
)
async def update_item(
    list_id: uuid.UUID,
    item_id: uuid.UUID,
    data: ListItemUpdate,
    user: CurrentUser,
    session: SessionDep,
) -> ListItemOut:
    """Change an item's text, tick or untick it, or both."""
    try:
        item = await lists_service.update_item(session, user.id, list_id, item_id, data)
    except (
        lists_service.ListNotFoundError,
        lists_service.ListItemNotFoundError,
    ) as exc:
        raise _item_not_found() from exc
    await session.commit()
    return ListItemOut.model_validate(item)


@router.delete(
    "/{list_id}/items/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses=_ITEM_NOT_FOUND,
)
async def delete_item(
    list_id: uuid.UUID, item_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> Response:
    try:
        await lists_service.delete_item(session, user.id, list_id, item_id)
    except (
        lists_service.ListNotFoundError,
        lists_service.ListItemNotFoundError,
    ) as exc:
        raise _item_not_found() from exc
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
