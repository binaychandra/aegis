"""
Configuration management using environment variables.
Loads from .env file and provides typed access to configuration values.
"""
import os
from pathlib import Path
from dotenv import load_dotenv

from app.core.paths import BACKEND_DIR, DEFAULT_CHROMA_DIR, DEFAULT_UPLOADS_DIR

# Load environment variables from .env file
env_path = BACKEND_DIR / '.env'
load_dotenv(dotenv_path=env_path)


def _resolve_dir(env_var: str, default: Path) -> str:
    """Read a directory from env; relative values are resolved against the backend dir."""
    value = os.getenv(env_var)
    if not value:
        return str(default)
    path = Path(value)
    return str(path if path.is_absolute() else (BACKEND_DIR / path).resolve())

# OpenRouter configuration for LLM operations
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o")
OPENROUTER_EMBEDDING_MODEL = os.getenv("OPENROUTER_EMBEDDING_MODEL", "openai/text-embedding-3-small")

# RAG Configuration
RAG_PERSIST_DIRECTORY = _resolve_dir("RAG_PERSIST_DIRECTORY", DEFAULT_CHROMA_DIR)
RAG_UPLOADS_DIRECTORY = _resolve_dir("RAG_UPLOADS_DIRECTORY", DEFAULT_UPLOADS_DIR)
RAG_CHUNK_SIZE = int(os.getenv("RAG_CHUNK_SIZE", "400"))
RAG_OVERLAP_SIZE = int(os.getenv("RAG_OVERLAP_SIZE", "50"))
RAG_USE_OPENAI_EMBEDDINGS = os.getenv("RAG_USE_OPENAI_EMBEDDINGS", "true").lower() == "true"

# Research Agent Configuration
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8000")

# Application Configuration
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
DEBUG = os.getenv("DEBUG", "true").lower() == "true"

print(f"✅ Configuration loaded from .env")
print(f"   Environment: {ENVIRONMENT}")
print(f"   OpenAI Embeddings: {'Enabled' if RAG_USE_OPENAI_EMBEDDINGS else 'Disabled'}")
