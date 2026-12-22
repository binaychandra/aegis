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
        
        # Create documents table (for RAG)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                file_name TEXT NOT NULL,
                content TEXT NOT NULL,
                upload_date TEXT NOT NULL,
                chunk_count INTEGER DEFAULT 0,
                metadata TEXT
            );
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
