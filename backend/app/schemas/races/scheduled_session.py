from datetime import datetime

from app.schemas.common.base import SchemaBase


class ScheduledSessionCreate(SchemaBase):
    meeting_key: int
    event_name: str
    circuit: str
    country: str
    name: str
    starts_at: datetime
    ends_at: datetime


class ScheduledSessionRead(ScheduledSessionCreate):
    id: int
    imported_at: datetime
