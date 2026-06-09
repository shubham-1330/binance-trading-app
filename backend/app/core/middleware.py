from time import perf_counter
from uuid import uuid4

from fastapi import FastAPI, Request
from loguru import logger
from starlette.responses import Response


def register_logging_middleware(app: FastAPI) -> None:
    @app.middleware("http")
    async def log_api_request(request: Request, call_next) -> Response:
        request_id = request.headers.get("x-request-id", str(uuid4()))
        started_at = perf_counter()
        client_host = request.client.host if request.client else "unknown"

        with logger.contextualize(request_id=request_id):
            logger.info(
                "API request started method={} path={} query={} client={}",
                request.method,
                request.url.path,
                request.url.query or "-",
                client_host,
            )

            try:
                response = await call_next(request)
            except Exception:
                duration_ms = (perf_counter() - started_at) * 1000
                logger.exception(
                    "API request failed method={} path={} duration_ms={:.2f}",
                    request.method,
                    request.url.path,
                    duration_ms,
                )
                raise

            duration_ms = (perf_counter() - started_at) * 1000
            response.headers["x-request-id"] = request_id
            log_method = logger.info
            if response.status_code >= 500:
                log_method = logger.error
            elif response.status_code >= 400:
                log_method = logger.warning

            log_method(
                "API response completed method={} path={} status_code={} duration_ms={:.2f} content_length={}",
                request.method,
                request.url.path,
                response.status_code,
                duration_ms,
                response.headers.get("content-length", "-"),
            )

            return response
