from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class StandingColumns:
    """Columns shared by driver and constructor standings.

    These are the official standings. They cannot be calculated by adding up
    race points: before 1991 only the best results of a season counted.
    """

    id: Mapped[int] = mapped_column(primary_key=True)
    season_id: Mapped[int] = mapped_column(ForeignKey("seasons.id"))
    round: Mapped[int]  # the standings after this round
    # Empty for entries without a rank, such as a disqualified driver.
    position: Mapped[int | None]
    position_text: Mapped[str] = mapped_column(String(30))
    points: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    wins: Mapped[int]

    @property
    def year(self) -> int:
        return self.season.year


class DriverStanding(StandingColumns, Base):
    """Stores a driver's place in the championship of one season."""

    __tablename__ = "driver_standings"
    __table_args__ = (
        UniqueConstraint("season_id", "driver_id", name="uq_season_driver_standing"),
    )

    driver_id: Mapped[int] = mapped_column(ForeignKey("drivers.id"), index=True)
    # The team of the driver's last race in that season.
    constructor_id: Mapped[int | None] = mapped_column(
        ForeignKey("constructors.id"), index=True
    )

    season: Mapped["Season"] = relationship()
    driver: Mapped["Driver"] = relationship()
    constructor: Mapped["Constructor | None"] = relationship()


class ConstructorStanding(StandingColumns, Base):
    """Stores a constructor's place in one season. The title began in 1958."""

    __tablename__ = "constructor_standings"
    __table_args__ = (
        UniqueConstraint(
            "season_id", "constructor_id", name="uq_season_constructor_standing"
        ),
    )

    constructor_id: Mapped[int] = mapped_column(
        ForeignKey("constructors.id"), index=True
    )

    season: Mapped["Season"] = relationship()
    constructor: Mapped["Constructor"] = relationship()
