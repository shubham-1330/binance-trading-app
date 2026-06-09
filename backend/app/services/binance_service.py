from dataclasses import dataclass
from decimal import Decimal
from functools import lru_cache
from time import sleep
from typing import Any, Callable, TypeVar

from binance.client import Client
from binance.exceptions import BinanceAPIException, BinanceOrderException, BinanceRequestException
from loguru import logger

from app.core.config import settings
from app.models.order import OrderSide, OrderType

T = TypeVar("T")


class BinanceServiceError(Exception):
    """Base exception for Binance integration failures."""


class BinanceAuthenticationError(BinanceServiceError):
    """Raised when Binance API credentials are missing or invalid."""


class BinanceOrderPlacementError(BinanceServiceError):
    """Raised when Binance rejects or fails an order placement request."""


@dataclass(frozen=True)
class BinanceOrderResult:
    exchange_order_id: str
    client_order_id: str
    symbol: str
    side: str
    type: str
    status: str
    executed_quantity: float
    original_quantity: float
    price: float | None
    raw: dict[str, Any]


class BinanceService:
    def __init__(
        self,
        *,
        api_key: str | None,
        api_secret: str | None,
        use_testnet: bool,
        request_timeout: int,
        retry_attempts: int,
        retry_delay_seconds: float,
    ) -> None:
        self.api_key = api_key
        self.api_secret = api_secret
        self.use_testnet = use_testnet
        self.request_timeout = request_timeout
        self.retry_attempts = max(1, retry_attempts)
        self.retry_delay_seconds = max(0, retry_delay_seconds)
        self._client: Client | None = None

    def place_futures_order(
        self,
        *,
        symbol: str,
        side: OrderSide,
        order_type: OrderType,
        quantity: float,
        client_order_id: str,
        price: float | None = None,
    ) -> BinanceOrderResult:
        self._validate_order(
            symbol=symbol,
            order_type=order_type,
            quantity=quantity,
            price=price,
        )

        params: dict[str, Any] = {
            "symbol": symbol.upper(),
            "side": side.value,
            "type": order_type.value,
            "quantity": self._format_decimal(quantity),
            "newClientOrderId": client_order_id,
            "recvWindow": 5000,
        }

        if order_type == OrderType.LIMIT:
            params["price"] = self._format_decimal(price)
            params["timeInForce"] = "GTC"

        client = self.client

        logger.info(
            "Submitting Binance Futures Testnet order: symbol={} side={} type={} quantity={} client_order_id={}",
            params["symbol"],
            params["side"],
            params["type"],
            params["quantity"],
            client_order_id,
        )

        response = self._with_retries(lambda: client.futures_create_order(**params))
        logger.info(
            "Binance Futures order accepted: exchange_order_id={} client_order_id={} status={}",
            response.get("orderId"),
            response.get("clientOrderId"),
            response.get("status"),
        )
        logger.debug("Binance Futures order response payload={}", response)
        return self._parse_order_response(response)

    @property
    def client(self) -> Client:
        if self._client is None:
            self._client = self._build_client()
        return self._client

    def _build_client(self) -> Client:
        if not self.api_key or not self.api_secret:
            logger.error("Binance credentials are missing.")
            raise BinanceAuthenticationError(
                "Binance API key and secret are required when trading is enabled.",
            )

        client = Client(
            self.api_key,
            self.api_secret,
            requests_params={"timeout": self.request_timeout},
            testnet=self.use_testnet,
            ping=False,
        )

        if self.use_testnet:
            client.FUTURES_URL = Client.FUTURES_TESTNET_URL

        try:
            self._with_retries(client.futures_account)
        except BinanceServiceError:
            self._client = None
            raise

        logger.info(
            "Authenticated Binance Futures client using {} environment.",
            "testnet" if self.use_testnet else "production",
        )
        return client

    def _with_retries(self, operation: Callable[[], T]) -> T:
        last_error: Exception | None = None

        for attempt in range(1, self.retry_attempts + 1):
            try:
                return operation()
            except BinanceAPIException as exc:
                last_error = exc
                if not self._is_retryable_api_error(exc) or attempt == self.retry_attempts:
                    logger.exception(
                        "Binance API error on attempt {}/{}: status_code={} code={} message={}",
                        attempt,
                        self.retry_attempts,
                        getattr(exc, "status_code", None),
                        getattr(exc, "code", None),
                        getattr(exc, "message", str(exc)),
                    )
                    raise self._map_api_exception(exc) from exc
                self._sleep_before_retry(attempt, exc)
            except (BinanceRequestException, TimeoutError, ConnectionError) as exc:
                last_error = exc
                if attempt == self.retry_attempts:
                    logger.exception(
                        "Binance request failed after {} attempts: {}",
                        self.retry_attempts,
                        exc,
                    )
                    raise BinanceOrderPlacementError("Binance request failed.") from exc
                self._sleep_before_retry(attempt, exc)
            except BinanceOrderException as exc:
                logger.exception("Binance order error: {}", exc)
                raise BinanceOrderPlacementError(str(exc)) from exc

        raise BinanceOrderPlacementError("Binance request failed.") from last_error

    def _sleep_before_retry(self, attempt: int, exc: Exception) -> None:
        delay = self.retry_delay_seconds * attempt
        logger.warning(
            "Retrying Binance request after failure on attempt {}/{} in {:.2f}s: {}",
            attempt,
            self.retry_attempts,
            delay,
            exc,
        )
        sleep(delay)

    @staticmethod
    def _is_retryable_api_error(exc: BinanceAPIException) -> bool:
        status_code = getattr(exc, "status_code", None)
        code = getattr(exc, "code", None)
        return status_code in {418, 429, 500, 502, 503, 504} or code in {-1001, -1003, -1006, -1007}

    @staticmethod
    def _map_api_exception(exc: BinanceAPIException) -> BinanceServiceError:
        status_code = getattr(exc, "status_code", None)
        code = getattr(exc, "code", None)
        message = getattr(exc, "message", str(exc))

        if status_code in {401, 403} or code in {-2014, -2015}:
            return BinanceAuthenticationError(f"Binance authentication failed: {message}")

        return BinanceOrderPlacementError(f"Binance order failed: {message}")

    @staticmethod
    def _validate_order(
        *,
        symbol: str,
        order_type: OrderType,
        quantity: float,
        price: float | None,
    ) -> None:
        if not symbol or not symbol.isalnum():
            raise BinanceOrderPlacementError("Symbol must be alphanumeric.")
        if quantity <= 0:
            raise BinanceOrderPlacementError("Quantity must be greater than 0.")
        if order_type == OrderType.LIMIT and price is None:
            raise BinanceOrderPlacementError("LIMIT orders require a price.")
        if order_type == OrderType.MARKET and price is not None:
            raise BinanceOrderPlacementError("MARKET orders must not include a price.")
        if price is not None and price <= 0:
            raise BinanceOrderPlacementError("Price must be greater than 0.")

    @staticmethod
    def _format_decimal(value: float | None) -> str:
        if value is None:
            raise BinanceOrderPlacementError("Missing decimal value.")
        return format(Decimal(str(value)).normalize(), "f")

    @staticmethod
    def _parse_order_response(response: dict[str, Any]) -> BinanceOrderResult:
        return BinanceOrderResult(
            exchange_order_id=str(response.get("orderId", "")),
            client_order_id=str(response.get("clientOrderId", "")),
            symbol=str(response.get("symbol", "")),
            side=str(response.get("side", "")),
            type=str(response.get("type", "")),
            status=str(response.get("status", "")),
            executed_quantity=float(response.get("executedQty", 0) or 0),
            original_quantity=float(response.get("origQty", 0) or 0),
            price=float(response["price"]) if response.get("price") not in {None, "", "0"} else None,
            raw=response,
        )


@lru_cache
def get_binance_service() -> BinanceService:
    return BinanceService(
        api_key=settings.binance_api_key,
        api_secret=settings.binance_api_secret,
        use_testnet=settings.binance_use_testnet,
        request_timeout=settings.binance_request_timeout,
        retry_attempts=settings.binance_retry_attempts,
        retry_delay_seconds=settings.binance_retry_delay_seconds,
    )
