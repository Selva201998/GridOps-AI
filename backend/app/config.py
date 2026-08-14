import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "WGI AI Grid Operations Prototype"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Gemini Configuration
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    
    # Data & Models paths
    MODELS_DIR: str = os.getenv("MODELS_DIR", "models")
    
    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
