from typing import Any, Generic, TypeVar

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import Base


ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    """Provide reusable database operations for domain repositories."""

    def __init__(self, database_session: Session, model: type[ModelType]):
        self.database_session = database_session
        self.model = model

    def get_by_id(self, record_id: int) -> ModelType | None:
        statement = select(self.model).where(self.model.id == record_id)
        return self.database_session.scalar(statement)

    def get_all(self, offset: int = 0, limit: int = 100) -> list[ModelType]:
        statement = (
            select(self.model)
            .offset(offset)
            .limit(limit)
        )
        return list(self.database_session.scalars(statement).all())

    def create(self, values: dict[str, Any]) -> ModelType:
        record = self.model(**values)
        self.database_session.add(record)
        self.database_session.flush()
        self.database_session.refresh(record)
        return record

    def update(
        self,
        record_id: int,
        values: dict[str, Any],
    ) -> ModelType | None:
        record = self.get_by_id(record_id)

        if record is None:
            return None

        for field, value in values.items():
            if field != "id":
                setattr(record, field, value)

        self.database_session.flush()
        self.database_session.refresh(record)
        return record

    def delete(self, record_id: int) -> bool:
        record = self.get_by_id(record_id)

        if record is None:
            return False

        self.database_session.delete(record)
        self.database_session.flush()
        return True
