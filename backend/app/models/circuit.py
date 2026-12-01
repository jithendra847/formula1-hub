from sqlalchemy import Float, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Circuit(Base):
    """Represents a Formula 1 circuit."""

    __tablename__ = "circuits"

    id: Mapped[int] = mapped_column(primary_key=True)
    circuit_ref: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(200))
    location: Mapped[str | None] = mapped_column(String(150))
    country: Mapped[str | None] = mapped_column(String(100))
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)
    altitude: Mapped[int | None]
    circuit_url: Mapped[str | None] = mapped_column(String(500))

    races: Mapped[list["Race"]] = relationship(back_populates="circuit")
