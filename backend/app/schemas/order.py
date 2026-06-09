from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.order import OrderSide, OrderStatus, OrderType


class OrderCreate(BaseModel):
    symbol: str = Field(..., min_length=5, max_length=16, examples=["BTCUSDT"])
    side: OrderSide
    type: OrderType
    quantity: float = Field(..., gt=0, le=1000)
    price: float | None = Field(default=None, gt=0)

    @field_validator("symbol")
    @classmethod
    def normalize_symbol(cls, value: str) -> str:
        symbol = value.strip().upper()
        if not symbol.endswith("USDT") or not symbol.isalnum():
            raise ValueError("symbol must be an alphanumeric USDT pair")
        return symbol

    @model_validator(mode="after")
    def validate_price_for_order_type(self) -> "OrderCreate":
        if self.type == OrderType.LIMIT and self.price is None:
            raise ValueError("LIMIT orders require a price")
        if self.type == OrderType.MARKET and self.price is not None:
            raise ValueError("MARKET orders must not include a price")
        return self


class OrderResponse(BaseModel):
    order_id: str
    symbol: str
    side: OrderSide
    type: OrderType
    quantity: float
    price: float | None
    status: OrderStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class OrdersResponse(BaseModel):
    total: int
    orders: list[OrderResponse]
