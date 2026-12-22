"""Exercise document storage with temporary databases and offline embeddings."""
import json
import os
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.testclient import TestClient

from app import dependencies
from app.api.routes import documents, rag, llm
from app.core import config
from app.db import documents as metadata, init_db
from app.agents.rag_agent.service import RAGService


class DocumentTests(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.path = self.root / "app.db"
        self.enterContext(patch.object(init_db, "DB_PATH", self.path))
        self.enterContext(patch.object(metadata, "DB_PATH", self.path))

    def test_upgrade_preserves_contents_and_forecasts(self):
        with closing(sqlite3.connect(self.path)) as db:
            db.executescript("""
                CREATE TABLE documents (id INTEGER PRIMARY KEY, file_name TEXT NOT NULL,
                    content TEXT NOT NULL, upload_date TEXT NOT NULL, chunk_count INTEGER, metadata TEXT);
                INSERT INTO documents VALUES (4,'old.txt','preserved','2026-01-01',1,'{}');
                CREATE TABLE demand_forecasting_final (basecode TEXT);
                INSERT INTO demand_forecasting_final VALUES ('abc');
            """)
        init_db.init_database()
        init_db.init_database()
        self.assertEqual(metadata.get_all_documents()[0]["filename"], "old.txt")
        self.assertEqual(metadata.insert_document({"filename": "new.txt", "success": True}), 5)
        with closing(sqlite3.connect(self.path)) as db:
            self.assertEqual(db.execute("SELECT content FROM documents_legacy").fetchone()[0], "preserved")
            self.assertEqual(db.execute("SELECT basecode FROM demand_forecasting_final").fetchone()[0], "abc")

    def test_upload_list_open_search_and_chat(self):
        init_db.init_database()
        uploads = self.root / "uploads"
        service = RAGService(persist_directory=str(self.root / "chroma"), uploads_directory=str(uploads))
        self.enterContext(patch.object(dependencies, "_rag_service", service))
        self.enterContext(patch.object(config, "OPENROUTER_API_KEY", "offline"))
        if not os.getenv("TIKTOKEN_CACHE_DIR"):
            self.enterContext(patch.object(service.chunker, "count_tokens", return_value=5))
        self.enterContext(patch("openai.resources.embeddings.Embeddings.create",
                                return_value=SimpleNamespace(data=[SimpleNamespace(embedding=[1., 0.])])))
        self.enterContext(patch.object(llm, "get_llm_response_stream", return_value=["violet"]))
        app = FastAPI()
        for route in (documents, rag, llm):
            app.include_router(route.router)
        app.mount("/uploads", StaticFiles(directory=uploads))
        client = TestClient(app)
        text = b"The test color is violet."
        response = client.post("/api/rag/upload", files={"file": ("test #1.txt", text, "text/plain")},
                               data={"collection": "research"})
        self.assertEqual(response.status_code, 200, response.text)
        doc, = client.get("/api/documents").json()["documents"]
        self.assertEqual(doc["collection"], "research")
        self.assertTrue(doc["view_url"].startswith("/uploads/"))
        self.assertEqual(client.get(doc["view_url"]).content, text)
        query = {"collection": "research", "question": "What color?"}
        stream = client.post("/api/llm/answer/stream", json=query)
        events = [json.loads(line[6:]) for line in stream.text.splitlines() if line.startswith("data: ")]
        self.assertEqual(events[0]["sources"], ["test #1.txt"])
        self.assertEqual(events[1]["content"], "violet")
        self.assertEqual(events[-1]["type"], "done")
        query["collection"] = "documents"
        self.assertIn("No matching documents", client.post("/api/llm/answer/stream", json=query).text)
