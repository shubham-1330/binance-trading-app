from secrets import token_hex

from fastapi import APIRouter, Depends, HTTPException, Query, status
from loguru import logger
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.order import Order, OrderSide, OrderStatus, OrderType
from app.schemas.order import OrderCreate, OrderResponse, OrdersResponse
from app.services.audit import write_log
from app.services.binance_service import (
    BinanceAuthenticationError,
    BinanceOrderPlacementError,
    get_binance_service,
)
from app.services.market import is_supported_symbol

router = APIRouter()


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order_in: OrderCreate, db: Session = Depends(get_db)) -> Order:
    if not is_supported_symbol(order_in.symbol):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported symbol '{order_in.symbol}'.",
        )

    client_order_id = f"BNF-{token_hex(4).upper()}"
    order_status = OrderStatus.FILLED if order_in.type == OrderType.MARKET else OrderStatus.OPEN
    exchange_order_id: str | None = None

    logger.info(
        "Order placement requested order_id={} symbol={} side={} type={} quantity={} price={} binance_enabled={}",
        client_order_id,
        order_in.symbol,
        order_in.side,
        order_in.type,
        order_in.quantity,
        order_in.price,
        settings.binance_enable_trading,
    )

    if settings.binance_enable_trading:
        try:
            exchange_order = get_binance_service().place_futures_order(
                symbol=order_in.symbol,
                side=order_in.side,
                order_type=order_in.type,
                quantity=order_in.quantity,
                price=order_in.price,
                client_order_id=client_order_id,
            )
            exchange_order_id = exchange_order.exchange_order_id
            order_status = _map_binance_status(exchange_order.status, order_status)
            logger.info(
                "Binance order response order_id={} exchange_order_id={} status={} executed_quantity={} original_quantity={}",
                client_order_id,
                exchange_order.exchange_order_id,
                exchange_order.status,
                exchange_order.executed_quantity,
                exchange_order.original_quantity,
            )
        except BinanceAuthenticationError as exc:
            logger.exception(
                "Order placement authentication failure order_id={} symbol={}",
                client_order_id,
                order_in.symbol,
            )
            _write_failed_order_log(db, order_in, client_order_id, str(exc))
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Binance authentication failed. Check API credentials.",
            ) from exc
        except BinanceOrderPlacementError as exc:
            logger.exception(
                "Order placement rejected by Binance order_id={} symbol={} reason={}",
                client_order_id,
                order_in.symbol,
                exc,
            )
            _write_failed_order_log(db, order_in, client_order_id, str(exc))
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=str(exc),
            ) from exc

    order = Order(
        order_id=client_order_id,
        symbol=order_in.symbol,
        side=order_in.side,
        type=order_in.type,
        quantity=order_in.quantity,
        price=order_in.price,
        status=order_status,
    )

    try:
        db.add(order)
        db.flush()
        write_log(
            db,
            level="INFO",
            event="ORDER_CREATED",
            message=(
                f"{order.side} {order.quantity} {order.symbol} {order.type} order {order.order_id}"
                + (f" exchange_order_id={exchange_order_id}" if exchange_order_id else "")
            ),
        )
        db.commit()
        db.refresh(order)
        logger.info(
            "Order placement stored order_id={} status={} exchange_order_id={}",
            order.order_id,
            order.status,
            exchange_order_id or "-",
        )
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Order placement persistence failed order_id={}", client_order_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create order.",
        ) from exc

    return order


def _map_binance_status(binance_status: str, fallback: OrderStatus) -> OrderStatus:
    status_map = {
        "NEW": OrderStatus.OPEN,
        "PARTIALLY_FILLED": OrderStatus.OPEN,
        "FILLED": OrderStatus.FILLED,
        "CANCELED": OrderStatus.CANCELLED,
        "CANCELLED": OrderStatus.CANCELLED,
        "REJECTED": OrderStatus.REJECTED,
        "EXPIRED": OrderStatus.CANCELLED,
    }
    return status_map.get(binance_status.upper(), fallback)


def _write_failed_order_log(
    db: Session,
    order_in: OrderCreate,
    client_order_id: str,
    error_message: str,
) -> None:
    try:
        write_log(
            db,
            level="ERROR",
            event="ORDER_REJECTED",
            message=(
                f"{order_in.side} {order_in.quantity} {order_in.symbol} {order_in.type} "
                f"order {client_order_id} rejected: {error_message}"
            ),
        )
        db.commit()
    except SQLAlchemyError:
        db.rollback()


@router.get("", response_model=OrdersResponse)
def read_orders(
    db: Session = Depends(get_db),
    symbol: str | None = Query(default=None, min_length=5, max_length=16),
    side: OrderSide | None = None,
    type: OrderType | None = None,
    status_filter: OrderStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> OrdersResponse:
    query = select(Order)
    count_query = select(func.count()).select_from(Order)

    filters = []
    if symbol:
        filters.append(Order.symbol == symbol.upper())
    if side:
        filters.append(Order.side == side)
    if type:
        filters.append(Order.type == type)
    if status_filter:
        filters.append(Order.status == status_filter)

    if filters:
        query = query.where(*filters)
        count_query = count_query.where(*filters)

    orders = db.scalars(
        query.order_by(Order.created_at.desc()).offset(offset).limit(limit),
    ).all()
    total = db.scalar(count_query) or 0

    return OrdersResponse(total=total, orders=list(orders))
