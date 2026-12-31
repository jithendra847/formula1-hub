from datetime import time
from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class PitStop(Base):
    """Stores one pit stop. Available from 2011."""

    __tablename__ = "pit_stops"
    __table_args__ = (
        UniqueConstraint(
            "race_id", "driver_id", "stop_number", name="uq_race_driver_stop"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    race_id: Mapped[int] = mapped_column(
        ForeignKey("races.id", ondelete="CASCADE")
    )
    driver_id: Mapped[int] = mapped_column(ForeignKey("drivers.id"), index=True)
    stop_number: Mapped[int]
    lap: Mapped[int]
    local_time: Mapped[time | None]
    # Time in the pit lane, not only the seconds the car stands still.
    duration_seconds: Mapped[Decimal | None] = mapped_column(Numeric(8, 3))

    driver: Mapped["Driver"] = relationship()
