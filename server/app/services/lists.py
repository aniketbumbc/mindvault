"""Personal lists and their items. Every query is filtered by user (items via their list)."""

import uuid
from datetime import UTC, datetime

from sqlalchemy import delete as sql_delete
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import ListItem, PersonalList
from app.schemas.personal_list import ListItemUpdate


class ListNotFoundError(Exception):
    """No such list for this user."""


class ListItemNotFoundError(Exception):
    """No such item in this user's list."""


def _now() -> datetime:
    return datetime.now(UTC)


async def list_lists(session: AsyncSession, user_id: uuid.UUID) -> list[PersonalList]:
    """All of the user's lists in creation order, each with its items (newest first)."""
    rows = await session.scalars(
        select(PersonalList)
        .where(PersonalList.user_id == user_id)
        .options(selectinload(PersonalList.items))
        .order_by(PersonalList.created_at, PersonalList.id)
    )
    return list(rows)


async def get(
    session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID
) -> PersonalList:
    """One of the user's lists, with its items loaded (async can't load them later)."""
    lst = await session.scalar(
        select(PersonalList)
        .where(PersonalList.id == list_id, PersonalList.user_id == user_id)
        .options(selectinload(PersonalList.items))
    )
    if lst is None:
        raise ListNotFoundError
    return lst


async def create(session: AsyncSession, user_id: uuid.UUID, name: str) -> PersonalList:
    lst = PersonalList(user_id=user_id, name=name, items=[])
    session.add(lst)
    await session.flush()
    await session.refresh(lst, ["created_at", "updated_at"])
    return lst


async def rename(
    session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID, name: str
) -> PersonalList:
    lst = await get(session, user_id, list_id)
    lst.name = name
    lst.updated_at = _now()
    await session.flush()
    return lst


async def delete(session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID) -> None:
    """Delete the list; the database deletes its items (ON DELETE CASCADE)."""
    lst = await get(session, user_id, list_id)
    await session.delete(lst)
    await session.flush()


# --- Items -----------------------------------------------------------------------


async def _owned_list_id(
    session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID
) -> uuid.UUID:
    """The list's id if it belongs to the user, else ListNotFoundError (no items loaded)."""
    found = await session.scalar(
        select(PersonalList.id).where(
            PersonalList.id == list_id, PersonalList.user_id == user_id
        )
    )
    if found is None:
        raise ListNotFoundError
    return found


async def _get_item(
    session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID, item_id: uuid.UUID
) -> ListItem:
    item = await session.scalar(
        select(ListItem)
        .join(PersonalList, ListItem.list_id == PersonalList.id)
        .where(
            ListItem.id == item_id,
            ListItem.list_id == list_id,
            PersonalList.user_id == user_id,
        )
    )
    if item is None:
        raise ListItemNotFoundError
    return item


async def add_item(
    session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID, text: str
) -> ListItem:
    await _owned_list_id(session, user_id, list_id)
    item = ListItem(list_id=list_id, text=text, done=False)
    session.add(item)
    await session.flush()
    await session.refresh(item, ["created_at"])
    return item


async def update_item(
    session: AsyncSession,
    user_id: uuid.UUID,
    list_id: uuid.UUID,
    item_id: uuid.UUID,
    data: ListItemUpdate,
) -> ListItem:
    """Change the text, tick/untick, or both (PATCH)."""
    await _owned_list_id(session, user_id, list_id)
    item = await _get_item(session, user_id, list_id, item_id)
    if data.text is not None:
        item.text = data.text
    if data.done is not None:
        item.done = data.done
    await session.flush()
    return item


async def delete_item(
    session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID, item_id: uuid.UUID
) -> None:
    await _owned_list_id(session, user_id, list_id)
    item = await _get_item(session, user_id, list_id, item_id)
    await session.delete(item)
    await session.flush()


async def clear_ticked(
    session: AsyncSession, user_id: uuid.UUID, list_id: uuid.UUID
) -> int:
    """Delete every ticked item in the list; returns how many."""
    await _owned_list_id(session, user_id, list_id)
    result = await session.execute(
        sql_delete(ListItem).where(ListItem.list_id == list_id, ListItem.done.is_(True))
    )
    return result.rowcount or 0
