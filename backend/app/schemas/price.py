from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PriceResponse(BaseModel):
    symbol: str = Field(..., examples=["BTCUSDT"])
    price: float = Field(..., gt=0)
    change_24h: float
    high_24h: float = Field(..., gt=0)
    low_24h: float = Field(..., gt=0)
    volume_24h: float = Field(..., ge=0)
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
