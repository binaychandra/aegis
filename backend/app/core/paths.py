"""
Filesystem locations used across the backend.
Kept free of side effects (no env validation) so the ML package and scripts
can import it without Azure credentials.
"""
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[2]
APP_DIR = BACKEND_DIR / "app"
STORAGE_DIR = BACKEND_DIR / "storage"

# SQLite database - use /app/data in Docker, backend/storage locally
_DOCKER_DATA_DIR = Path("/app/data")
DATA_DIR = _DOCKER_DATA_DIR if _DOCKER_DATA_DIR.exists() else STORAGE_DIR
DB_PATH = DATA_DIR / "aegis_database.db"

DEFAULT_UPLOADS_DIR = STORAGE_DIR / "uploads"
DEFAULT_CHROMA_DIR = STORAGE_DIR / "chroma_rag_db"

NPD_OPTIONS_FILE = BACKEND_DIR / "config" / "npd-options.yaml"
ML_ARTIFACTS_DIR = APP_DIR / "ml" / "artifacts"
STATIC_DIR = APP_DIR / "static"
FRONTEND_DIST_DIR = BACKEND_DIR.parent / "frontend" / "dist"
