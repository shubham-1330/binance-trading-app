from sqlalchemy.orm import Session

from app.models.log import AppLog


def write_log(db: Session, *, level: str, event: str, message: str) -> AppLog:
    log = AppLog(level=level.upper(), event=event, message=message)
    db.add(log)
    db.flush()
    return log
