from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.log import AppLog
from app.schemas.log import LogsResponse

router = APIRouter()


@router.get("", response_model=LogsResponse)
def read_logs(
    db: Session = Depends(get_db),
    level: str | None = Query(default=None, min_length=3, max_length=16),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> LogsResponse:
    query = select(AppLog)
    count_query = select(func.count()).select_from(AppLog)

    if level:
        normalized_level = level.upper()
        query = query.where(AppLog.level == normalized_level)
        count_query = count_query.where(AppLog.level == normalized_level)

    logs = db.scalars(
        query.order_by(AppLog.created_at.desc()).offset(offset).limit(limit),
    ).all()
    total = db.scalar(count_query) or 0

    return LogsResponse(total=total, logs=list(logs))
