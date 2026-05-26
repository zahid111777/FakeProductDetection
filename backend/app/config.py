from pathlib import Path

from pydantic_settings import BaseSettings

_BASE_DIR = Path(__file__).resolve().parent.parent  # backend/


class Settings(BaseSettings):
    db_path: str = str(_BASE_DIR / "fake_product.db")

    jwt_secret: str = "change-this-to-a-strong-random-secret-key"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 480

    admin_email: str = "admin@bibiruqia.com"
    admin_password: str = "Admin@123"

    class Config:
        env_file = ".env"


settings = Settings()
