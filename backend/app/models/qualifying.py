from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class QualifyingResult(Base):
    """Stores one driver's qualifying position and lap times."""

    __tablename__ = "qualifying_results"
    __table_args__ = (
        UniqueConstraint("race_id", "driver_id", name="uq_qualifying_driver_result"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    race_id: Mapped[int] = mapped_column(
        ForeignKey("races.id", ondelete="CASCADE")
    )
    driver_id: Mapped[int] = mapped_column(ForeignKey("drivers.id"), index=True)
    constructor_id: Mapped[int] = mapped_column(
        ForeignKey("constructors.id"), index=True
    )
    car_number: Mapped[int | None]
    position: Mapped[int | None]
    # Best lap in each part. Slower drivers do not reach parts 2 and 3.
    q1_time: Mapped[str | None] = mapped_column(String(20))
    q2_time: Mapped[str | None] = mapped_column(String(20))
    q3_time: Mapped[str | None] = mapped_column(String(20))

    race: Mapped["Race"] = relationship()
    driver: Mapped["Driver"] = relationship()
    constructor: Mapped["Constructor"] = relationship()
