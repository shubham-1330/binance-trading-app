from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.price import PriceResponse
from app.services.market import get_market_prices

router = APIRouter()


@router.get("", response_model=list[PriceResponse])
def read_prices(symbol: str | None = Query(default=None, min_length=5, max_length=16)) -> list[PriceResponse]:
    prices = get_market_prices(symbol)
    if symbol and not prices:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Price for symbol '{symbol.upper()}' was not found.",
        )
    return prices
