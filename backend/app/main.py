# mypy: disable - error - code = "no-untyped-def,misc"
import os
from contextlib import closing
import sqlite3
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse

from app.core.config import RAG_UPLOADS_DIRECTORY
from app.core.paths import FRONTEND_DIST_DIR, STATIC_DIR, DB_PATH
from app.api.routes import prediction, npd, rag, llm, documents, research, analysis
from app.db.init_db import init_database

# Initialize database tables
init_database()

# Define the FastAPI app
app = FastAPI()

@app.get("/api/health", include_in_schema=False)
def health():
    with closing(sqlite3.connect(DB_PATH, timeout=1)) as db:
        ready = db.execute(
            "SELECT 1 FROM sqlite_master WHERE type='table' AND name='demand_forecasting_final'"
        ).fetchone() is not None
    return {"status": "ok", "forecast_history": ready}


# Configure CORS with streaming support
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",  # Frontend container (Nginx)
        "http://localhost:8000",  # Backend server
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
        "https://aegis-fm-hzh3gcb6bagea0hf.eastus-01.azurewebsites.net",  # Azure deployment
        "https://*.azurewebsites.net",  # All Azure Web Apps
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],  # Important for streaming
)

# Add middleware to disable buffering for SSE
@app.middleware("http")
async def disable_buffering(request, call_next):
    response = await call_next(request)
    if response.headers.get("content-type", "").startswith("text/event-stream"):
        response.headers["X-Accel-Buffering"] = "no"
        response.headers["Cache-Control"] = "no-cache"
    return response

# Mount uploads directory for file access
uploads_path = os.path.abspath(RAG_UPLOADS_DIRECTORY)
os.makedirs(uploads_path, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_path), name="uploads")

# Mount static directory for HTML files
static_path = str(STATIC_DIR)
if os.path.exists(static_path):
    app.mount("/static", StaticFiles(directory=static_path), name="static")

# Include routers
app.include_router(prediction.router)
app.include_router(npd.router)
app.include_router(rag.router)
app.include_router(llm.router)
app.include_router(documents.router)
app.include_router(research.router)
app.include_router(analysis.router)


@app.get("/report/{filename}")
async def view_report(filename: str):
    """Serve markdown report viewer."""
    static_path = STATIC_DIR / "report-viewer.html"
    with open(static_path, 'r', encoding='utf-8') as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)


# Serve React frontend static files
frontend_path = FRONTEND_DIST_DIR
if frontend_path.is_dir() and (frontend_path / "index.html").is_file():
    print(f"✅ Serving frontend from: {frontend_path}")
    # Mount frontend static files (js, css, images, etc.)
    app.mount("/assets", StaticFiles(directory=str(frontend_path / "assets")), name="frontend-assets")
    
    # Serve index.html for all other routes (SPA routing)
    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        """Serve React app for all non-API routes."""
        # Serve a built file only if it resolves inside the dist folder (blocks ../ traversal)
        dist_root = frontend_path.resolve()
        file_path = (dist_root / full_path).resolve()
        if file_path.is_file() and file_path.is_relative_to(dist_root):
            return FileResponse(file_path)
        
        # Otherwise serve index.html (SPA routing)
        index_file = frontend_path / "index.html"
        return HTMLResponse(content=index_file.read_text(encoding="utf-8"))
else:
    print("Frontend served separately")
    
    @app.get("/")
    async def frontend_not_built():
        return HTMLResponse(
            content="<h1>Frontend not built</h1><p>Run 'npm run build' in the frontend directory.</p>",
            status_code=503
        )


