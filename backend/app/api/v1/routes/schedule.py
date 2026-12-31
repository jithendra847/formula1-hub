from fastapi import APIRouter

from app.core.session import DatabaseSession
from app.schemas import ScheduledSessionRead
from app.schemas.common.responses import APIResponse
from app.services import schedule_service

router = APIRouter(prefix="/schedule", tags=["Schedule"])


@router.get("/next-race", response_model=APIResponse[list[ScheduledSessionRead]])
def get_next_race(database_session: DatabaseSession):
    """Return the sessions of the next race weekend. Empty when none is known."""

    sessions = schedule_service.get_next_race(database_session)
    return APIResponse(message="Next race retrieved.", data=sessions)
