from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Constructor(Base):
    """Represents an F1 constructor/team."""

    __tablename__ = "constructors"

    id: Mapped[int] = mapped_column(primary_key=True)
    constructor_ref: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(150))
    nationality: Mapped[str | None] = mapped_column(String(100))
    profile_url: Mapped[str | None] = mapped_column(String(500))

    race_results: Mapped[list["RaceResult"]] = relationship(
        back_populates="constructor"
    )
