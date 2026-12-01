from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Season(Base):
    """Represents a Formula 1 championship season."""

    __tablename__ = "seasons"

    id: Mapped[int] = mapped_column(primary_key=True)
    year: Mapped[int] = mapped_column(unique=True, index=True)
    season_url: Mapped[str | None]

    races: Mapped[list["Race"]] = relationship(back_populates="season")
