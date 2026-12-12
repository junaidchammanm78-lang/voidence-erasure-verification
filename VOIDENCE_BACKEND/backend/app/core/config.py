from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    PROJECT_NAME: str = "VOIDENCE"
    PROJECT_TITLE: str = "Cross-Layer AI Data Erasure Verification and Residual Exposure Detection Platform"
    API_V1_STR: str = "/api/v1"
    VERSION: str = "0.1.0-phase1"
    
    ENVIRONMENT: str = Field(default="development")
    DEBUG: bool = Field(default=True)
    HOST: str = Field(default="127.0.0.1")
    PORT: int = Field(default=8000)
    
    SECRET_KEY: str = Field(default="voidence_insecure_development_key_change_in_production")
    ALGORITHM: str = Field(default="HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60)
    OTP_EXPIRY_MINUTES: int = Field(default=10)
    OTP_MAX_ATTEMPTS: int = Field(default=5)
    OTP_RESEND_COOLDOWN_SECONDS: int = Field(default=60)
    PASSWORD_RESET_EXPIRY_MINUTES: int = Field(default=15)
    SENDGRID_API_KEY: str = Field(default="")
    SENDGRID_FROM_EMAIL: str = Field(default="")
    TWILIO_ACCOUNT_SID: str = Field(default="")
    TWILIO_AUTH_TOKEN: str = Field(default="")
    TWILIO_FROM_PHONE: str = Field(default="")
    COOKIE_SECURE: bool = Field(default=False)
    COOKIE_SAMESITE: str = Field(default="lax")
    
    DATABASE_URL: str = Field(default="sqlite:///./voidence.db")
    CHROMA_PERSIST_DIRECTORY: str = Field(default="./chroma_data")
    
    CORS_ORIGINS: str = Field(default="http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173")
    
    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
