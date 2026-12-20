from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str = (
        "postgresql+asyncpg://storybook:local_dev@127.0.0.1:5432/storybook"
    )
    redis_url: str = "redis://127.0.0.1:6379/0"
    firebase_project_id: str = "demo-storybook"


settings = Settings()
