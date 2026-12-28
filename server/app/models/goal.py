import uuid
from datetime import date, datetime

from sqlalchemy import CheckConstraint, Date, DateTime, Double, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Goal(Base):
    """A Personal goal with progress, e.g. "Read 12 books": current 3 of target 12."""

    __tablename__ = "goals"
    __table_args__ = (
        CheckConstraint("target > 0", name="target_positive"),
        CheckConstraint("current >= 0", name="current_not_negative"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(200))
    current: Mapped[float] = mapped_column(Double, server_default="0")
    target: Mapped[float] = mapped_column(Double)
    unit: Mapped[str] = mapped_column(
        String(30), server_default=""
    )  # "books", "km", "%"
    due_date: Mapped[date | None] = mapped_column(Date)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
