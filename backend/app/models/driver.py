from datetime import date

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Driver(Base):
    """Represents an F1 driver."""

    __tablename__ = "drivers"

    id: Mapped[int] = mapped_column(primary_key=True)
    driver_ref: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    permanent_number: Mapped[int | None]
    # Not unique: VER is both Max Verstappen and Jean-Eric Vergne.
    code: Mapped[str | None] = mapped_column(String(3))
    forename: Mapped[str] = mapped_column(String(100))
    surname: Mapped[str] = mapped_column(String(100))
    date_of_birth: Mapped[date | None]
    nationality: Mapped[str | None] = mapped_column(String(100))
    profile_url: Mapped[str | None] = mapped_column(String(500))

    race_results: Mapped[list["RaceResult"]] = relationship(
        back_populates="driver"
    )
