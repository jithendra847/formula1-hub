from datetime import datetime

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ScheduledSession(Base):
    """Stores one planned session, such as qualifying. The source is OpenF1.

    This is separate from `races`, because the calendar of a new season is known
    long before Jolpica has that season.
    """

    __tablename__ = "scheduled_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    # OpenF1's number for the weekend. All its sessions have the same one.
    meeting_key: Mapped[int]
    event_name: Mapped[str] = mapped_column(String(200))
    circuit: Mapped[str] = mapped_column(String(100))
    country: Mapped[str] = mapped_column(String(100))
    name: Mapped[str] = mapped_column(String(100))
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    imported_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
