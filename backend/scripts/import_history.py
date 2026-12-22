"""Import historical tables from a trusted SQLite backup on stdin, once."""
import shutil
from contextlib import closing
import sqlite3
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile

from app.core.paths import DB_PATH

TABLES = (
    "demand_forecasting_final", "holidays", "list_price", "master_product",
    "nielsen", "nielsen_flag", "npd_week", "promo", "seasonal", "sell_in",
    "temperature", "all_table_info",
)


def import_history(source: Path, target: Path) -> None:
    with closing(sqlite3.connect(target, timeout=30, uri=True)) as db, db:
        db.execute("ATTACH DATABASE ? AS seed", (source.as_uri() + "?mode=ro",))
        available = {r[0] for r in db.execute("SELECT name FROM seed.sqlite_master WHERE type='table'")}
        if "demand_forecasting_final" not in available or not db.execute(
            "SELECT 1 FROM seed.demand_forecasting_final LIMIT 1"
        ).fetchone():
            raise ValueError("Backup must contain nonempty demand_forecasting_final")
        db.execute("BEGIN IMMEDIATE")
        for table in TABLES:
            if table in available:
                # CREATE without IF NOT EXISTS intentionally rejects existing data.
                db.execute(f'CREATE TABLE main."{table}" AS SELECT * FROM seed."{table}"')
        db.execute("CREATE INDEX idx_forecast_category ON demand_forecasting_final(category_mdlz)")
    print("Historical tables imported.")


if __name__ == "__main__":
    with NamedTemporaryFile(dir=DB_PATH.parent) as backup:
        shutil.copyfileobj(sys.stdin.buffer, backup)
        backup.flush()
        import_history(Path(backup.name), DB_PATH)
