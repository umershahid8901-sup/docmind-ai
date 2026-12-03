import os
from pathlib import Path
from pydantic_settings import BaseSettings

# Base Directory: backend/
BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    PROJECT_NAME: str = "DocMind AI"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"

    HOST: str = "0.0.0.0"
    PORT: int = 8000
    ENVIRONMENT: str = "development"

    # OpenAI Configuration
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    OPENAI_EMBEDDING_MODEL: str = "text-embedding-3-small"

    # RAG Settings
    CHUNK_SIZE: int = 500
    CHUNK_OVERLAP: int = 50
    SIMILARITY_THRESHOLD: float = 0.35
    TOP_K_RESULTS: int = 4
    SYSTEM_PROMPT: str = (
        "You are a knowledge-base assistant. Answer the user's question only using the provided context. "
        "Do not invent facts. If the answer is not present in the context, clearly state that the "
        "information could not be found in the knowledge base."
    )

    # Storage Paths
    CHROMA_PERSIST_DIR: str = "/tmp/chroma_db" if os.environ.get("VERCEL") else str(BASE_DIR / "chroma_db")
    UPLOAD_DIR: str = "/tmp/uploaded_documents" if os.environ.get("VERCEL") else str(BASE_DIR / "uploaded_documents")
    SAMPLE_DOCS_DIR: str = str(BASE_DIR / "sample_documents")

    # File limits
    MAX_FILE_SIZE_MB: int = 25
    ALLOWED_EXTENSIONS: set = {".pdf", ".txt", ".docx"}

    class Config:
        env_file = str(BASE_DIR / ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()

# Ensure directories exist with fallback for read-only environments
for path_dir in [settings.CHROMA_PERSIST_DIR, settings.UPLOAD_DIR, settings.SAMPLE_DOCS_DIR]:
    try:
        os.makedirs(path_dir, exist_ok=True)
    except Exception as err:
        pass

