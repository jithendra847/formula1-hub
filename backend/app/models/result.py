from sqlalchemy import ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class RaceResult(Base):
    """Stores one driver's result in a particular Grand Prix."""

    __tablename__ = "race_results"
    __table_args__ = (
        UniqueConstraint("race_id", "driver_id", name="uq_race_driver_result"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    race_id: Mapped[int] = mapped_column(ForeignKey("races.id"))
    driver_id: Mapped[int] = mapped_column(ForeignKey("drivers.id"))
    constructor_id: Mapped[int] = mapped_column(ForeignKey("constructors.id"))

    grid_position: Mapped[int | None]
    finishing_position: Mapped[int | None]
    position_text: Mapped[str | None] = mapped_column(String(30))
    points: Mapped[float] = mapped_column(Numeric(6, 2), default=0)
    laps_completed: Mapped[int] = mapped_column(default=0)
    status: Mapped[str | None] = mapped_column(String(100))
    race_time: Mapped[str | None] = mapped_column(String(50))
    fastest_lap_rank: Mapped[int | None]
    fastest_lap_time: Mapped[str | None] = mapped_column(String(30))
    fastest_lap_speed: Mapped[float | None] = mapped_column(Numeric(8, 3))

    race: Mapped["Race"] = relationship(back_populates="results")
    driver: Mapped["Driver"] = relationship(back_populates="race_results")
    constructor: Mapped["Constructor"] = relationship(
        back_populates="race_results"
    )
