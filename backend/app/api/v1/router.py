from fastapi import APIRouter

from app.api.v1.endpoints import health, logs, orders, prices

router = APIRouter()
router.include_router(health.router, prefix="/health", tags=["health"])
router.include_router(prices.router, prefix="/prices", tags=["prices"])
router.include_router(orders.router, prefix="/orders", tags=["orders"])
router.include_router(logs.router, prefix="/logs", tags=["logs"])
