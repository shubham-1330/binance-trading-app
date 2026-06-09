from datetime import datetime, timezone

from app.schemas.price import PriceResponse


MOCK_MARKET_PRICES = {
    "BTCUSDT": {"price": 68452.10, "change_24h": 2.41, "high_24h": 69020.00, "low_24h": 66880.00, "volume_24h": 3_420_000_000},
    "ETHUSDT": {"price": 3742.80, "change_24h": 1.18, "high_24h": 3810.45, "low_24h": 3668.20, "volume_24h": 1_180_000_000},
    "SOLUSDT": {"price": 164.22, "change_24h": -0.92, "high_24h": 168.10, "low_24h": 160.35, "volume_24h": 612_000_000},
    "BNBUSDT": {"price": 612.04, "change_24h": 0.63, "high_24h": 618.88, "low_24h": 601.44, "volume_24h": 428_000_000},
}


def get_market_prices(symbol: str | None = None) -> list[PriceResponse]:
    symbols = [symbol.upper()] if symbol else list(MOCK_MARKET_PRICES)
    timestamp = datetime.now(timezone.utc)

    return [
        PriceResponse(symbol=item, timestamp=timestamp, **MOCK_MARKET_PRICES[item])
        for item in symbols
        if item in MOCK_MARKET_PRICES
    ]


def is_supported_symbol(symbol: str) -> bool:
    return symbol.upper() in MOCK_MARKET_PRICES
