from datetime import date, time

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Race(Base):
    """Represents a Grand Prix within a championship season."""

    __tablename__ = "races"
    __table_args__ = (
        UniqueConstraint("season_id", "round", name="uq_season_race_round"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    season_id: Mapped[int] = mapped_column(ForeignKey("seasons.id"))
    circuit_id: Mapped[int] = mapped_column(
        ForeignKey("circuits.id"), index=True
    )
    round: Mapped[int]
    name: Mapped[str] = mapped_column(String(200))
    race_date: Mapped[date]
    race_time: Mapped[time | None]  # UTC
    race_url: Mapped[str | None] = mapped_column(String(500))

    season: Mapped["Season"] = relationship(back_populates="races")
    circuit: Mapped["Circuit"] = relationship(back_populates="races")
    results: Mapped[list["RaceResult"]] = relationship(
        back_populates="race"
    )

    @property
    def year(self) -> int:
        return self.season.year
