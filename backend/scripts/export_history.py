"""Write a standalone history-only seed for a new Aegis installation."""
from app.core.paths import DB_PATH
from scripts.import_history import import_history


if __name__ == "__main__":
    output = DB_PATH.with_name("aegis-history.db")
    # Avoid overwriting another backup or including unrelated local tables.
    output.touch(mode=0o600, exist_ok=False)
    try:
        import_history(DB_PATH, output)
    except Exception:
        output.unlink()
        raise
    print(f"Seed ready: {output}")
