from datetime import datetime

from app.schemas.common.base import SchemaBase


class SeasonBase(SchemaBase):
    year: int
    season_url: str | None = None


class SeasonCreate(SeasonBase):
    pass


class SeasonRead(SeasonBase):
    id: int
    last_imported_at: datetime | None = None
