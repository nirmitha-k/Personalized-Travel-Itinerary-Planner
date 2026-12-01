from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str
    supabase_service_key: str
    jwt_secret: str
    jwt_expire_minutes: int = 60 * 24 * 7
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-20b"
    cors_origins: str = "http://localhost:5173"


settings = Settings()
