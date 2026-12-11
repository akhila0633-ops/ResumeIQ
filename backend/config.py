from pydantic_settings import BaseSettings
from pydantic import PostgresDsn
class Settings(BaseSettings):
    DATABASE_URL: PostgresDsn
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    AI_API_KEY: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
