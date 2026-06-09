from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Binance Futures Testnet Trading Platform"
    app_env: str = "development"
    app_debug: bool = True
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./binance_futures_testnet.db"
    log_level: str = "INFO"
    log_file: str = "logs/application.log"
    log_rotation: str = "10 MB"
    log_retention: str = "14 days"
    binance_api_key: str | None = None
    binance_api_secret: str | None = None
    binance_use_testnet: bool = True
    binance_enable_trading: bool = False
    binance_request_timeout: int = 10
    binance_retry_attempts: int = 3
    binance_retry_delay_seconds: float = 0.5

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
