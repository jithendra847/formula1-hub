from datetime import datetime

from app.schemas.common.base import SchemaBase


class SeasonRead(SchemaBase):
    id: int
    year: int
    season_url: str | None = None
    last_imported_at: datetime | None = None
