from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class ResultColumns:
    """Columns shared by Grand Prix results and sprint results."""

    id: Mapped[int] = mapped_column(primary_key=True)
    race_id: Mapped[int] = mapped_column(
        ForeignKey("races.id", ondelete="CASCADE")
    )
    driver_id: Mapped[int] = mapped_column(
        ForeignKey("drivers.id"), index=True
    )
    constructor_id: Mapped[int] = mapped_column(
        ForeignKey("constructors.id"), index=True
    )

    car_number: Mapped[int | None]
    grid_position: Mapped[int | None]
    finishing_position: Mapped[int | None]
    position_text: Mapped[str | None] = mapped_column(String(30))
    points: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=0)
    laps_completed: Mapped[int] = mapped_column(default=0)
    status: Mapped[str | None] = mapped_column(String(100))
    race_time: Mapped[str | None] = mapped_column(String(50))
    fastest_lap_rank: Mapped[int | None]
    fastest_lap_time: Mapped[str | None] = mapped_column(String(30))
    fastest_lap_speed: Mapped[Decimal | None] = mapped_column(Numeric(8, 3))


class RaceResult(ResultColumns, Base):
    """Stores one driver's result in one car in a particular Grand Prix.

    In the 1950s drivers could swap cars during a race, so the same driver
    can have several results in one race. The car number tells them apart.
    """

    __tablename__ = "race_results"
    __table_args__ = (
        UniqueConstraint(
            "race_id",
            "driver_id",
            "car_number",
            name="uq_race_driver_car_result",
            # Treat two missing car numbers as equal, so they still clash.
            postgresql_nulls_not_distinct=True,
        ),
    )

    race: Mapped["Race"] = relationship(back_populates="results")
    driver: Mapped["Driver"] = relationship(back_populates="race_results")
    constructor: Mapped["Constructor"] = relationship(
        back_populates="race_results"
    )


class SprintResult(ResultColumns, Base):
    """Stores one driver's result in a sprint, the short Saturday race."""

    __tablename__ = "sprint_results"
    __table_args__ = (
        UniqueConstraint("race_id", "driver_id", name="uq_sprint_driver_result"),
    )

    race: Mapped["Race"] = relationship()
    driver: Mapped["Driver"] = relationship()
    constructor: Mapped["Constructor"] = relationship()
