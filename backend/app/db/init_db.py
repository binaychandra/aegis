"""
Database initialization script.
Creates all required tables if they don't exist.
"""
import sqlite3
import os

from app.core.paths import DB_PATH


def init_database():
    """Initialize database with all required tables."""
    conn = None
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Create npd_input table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS npd_input (
                npd_id TEXT PRIMARY KEY,
                creation_date TEXT NOT NULL,
                created_by TEXT NOT NULL CHECK (created_by IN ('User', 'Agent')),
                product_name TEXT,
                category TEXT,
                country TEXT,
                product_range TEXT,
                segment TEXT,
                flavour TEXT,
                choco TEXT,
                salty TEXT,
                launch_date TEXT,
                weight_per_unit_mdlz REAL,
                list_price_per_unit_mdlz REAL,
                pack_group TEXT,
                supersegment TEXT,
                base_number_in_multipack TEXT,
                level_of_sugar TEXT
            );
        """)
        
        # Create npd_prediction_output table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS npd_prediction_output (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                npd_id TEXT NOT NULL,
                product_name TEXT,
                creation_date TEXT NOT NULL,
                category TEXT,
                year_month TEXT,
                launch_date TEXT,
                tesco REAL,
                sainsburys REAL,
                asda REAL,
                morrisons REAL,
                others REAL,
                total_prediction REAL,
                FOREIGN KEY (npd_id) REFERENCES npd_input(npd_id) ON DELETE CASCADE
            );
        """)
        
        # Create npd_similarity_details table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS npd_similarity_details (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                npd_id TEXT NOT NULL,
                base_number_in_multipack TEXT,
                basecode TEXT,
                choco TEXT,
                flavour TEXT,
                list_price_per_unit_mdlz REAL,
                monthly_sellin_history TEXT,
                product_range TEXT,
                salty TEXT,
                similarity_score REAL,
                supersegment TEXT,
                weight_per_unit_mdlz REAL,
                FOREIGN KEY (npd_id) REFERENCES npd_input(npd_id) ON DELETE CASCADE
            );
        """)
        
        # Early deployments used a text-only schema. Preserve its original
        # content and metadata, including fields that have no modern equivalent.
        cursor.execute("BEGIN IMMEDIATE")
        columns = {row[1] for row in cursor.execute("PRAGMA table_info(documents)")}
        legacy = "file_name" in columns and "filename" not in columns
        if legacy:
            cursor.execute("ALTER TABLE documents RENAME TO documents_legacy")

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                file_path TEXT,
                file_type TEXT,
                file_size INTEGER,
                collection TEXT NOT NULL,
                status TEXT NOT NULL,
                description TEXT,
                chunks_count INTEGER NOT NULL,
                stats TEXT,
                error_message TEXT,
                indexed_at TEXT NOT NULL
            )
        """)
        if legacy:
            cursor.execute("""
                INSERT INTO documents
                    (id, filename, collection, status, chunks_count, indexed_at, description)
                SELECT id, file_name, 'documents', 'failed', COALESCE(chunk_count, 0),
                       upload_date, 'Legacy record. Upload the original file to index it.'
                FROM documents_legacy
            """)

        conn.commit()
        print("✅ Database tables initialized successfully")
        
    except Exception as e:
        print(f"❌ Error initializing database: {str(e)}")
        raise
    finally:
        if conn:
            conn.close()


if __name__ == "__main__":
    init_database()
