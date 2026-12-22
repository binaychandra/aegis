"""Offline checks for deployment bootstrap and category-scoped reads."""
from contextlib import closing
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from sqlalchemy import create_engine

from app.ml.predictor.data_loader import DataLoader
from scripts.import_history import import_history


class DeploymentTests(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.source = Path(tmp.name) / "seed.db"
        self.target = Path(tmp.name) / "app.db"
        with closing(sqlite3.connect(self.source)) as db, db:
            db.executescript("""
                CREATE TABLE demand_forecasting_final (category_mdlz TEXT, basecode TEXT);
                INSERT INTO demand_forecasting_final VALUES ('EUCH','a'), ('EUCO','b');
                CREATE TABLE documents (content TEXT);
                INSERT INTO documents VALUES ('private');
            """)

    def test_import_is_selective_and_refuses_replacement(self):
        import_history(self.source, self.target)
        with self.assertRaises(sqlite3.OperationalError):
            import_history(self.source, self.target)
        with closing(sqlite3.connect(self.target)) as db:
            self.assertEqual(db.execute("SELECT count(*) FROM demand_forecasting_final").fetchone()[0], 2)
            self.assertIsNone(db.execute("SELECT name FROM sqlite_master WHERE name='documents'").fetchone())

    def test_category_cache_is_scoped(self):
        loader = DataLoader()
        loader.engine = create_engine(f"sqlite:///{self.source}")
        self.addCleanup(loader.close)
        for category, expected in (("EUCH", ["a"]), ("EUCO", ["b"]), (None, ["a", "b"])):
            self.assertEqual(loader.load_historical_data(category).basecode.tolist(), expected)
