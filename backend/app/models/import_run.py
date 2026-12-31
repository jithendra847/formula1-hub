from datetime import datetime

from sqlalchemy import DateTime, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ImportRun(Base):
    """Records the import of one kind of data: what it covered and how it ended."""

    __tablename__ = "import_runs"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset: Mapped[str] = mapped_column(String(30))
    first_year: Mapped[int]
    last_year: Mapped[int]
    status: Mapped[str] = mapped_column(String(20))  # running, succeeded, failed
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    rows_saved: Mapped[int] = mapped_column(default=0)
    error: Mapped[str | None] = mapped_column(Text)
