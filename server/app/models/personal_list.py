import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, func
from sqlalchemy import text as sql_text  # `text` is also a column name below
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class PersonalList(Base):
    """A Personal checklist (e.g. "Groceries"). Lists are shown in creation order."""

    __tablename__ = "lists"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # Newest first, as the client adds items at the top.
    items: Mapped[list["ListItem"]] = relationship(
        back_populates="list",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="(ListItem.created_at.desc(), ListItem.id.desc())",
    )


class ListItem(Base):
    """One line in a list. Ownership comes from its list (the list's user_id)."""

    __tablename__ = "list_items"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    list_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("lists.id", ondelete="CASCADE"), index=True
    )
    text: Mapped[str] = mapped_column(String(500))
    done: Mapped[bool] = mapped_column(Boolean, server_default=sql_text("false"))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    list: Mapped[PersonalList] = relationship(back_populates="items")
