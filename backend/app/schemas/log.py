from datetime import datetime

from pydantic import BaseModel, ConfigDict


class LogResponse(BaseModel):
    id: int
    level: str
    event: str
    message: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LogsResponse(BaseModel):
    total: int
    logs: list[LogResponse]
