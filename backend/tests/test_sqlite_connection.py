"""
Quick test script to verify SQLite database migration.
Run this to check if all connections work properly.
"""
import sys
import sqlite3
from app.db.documents import DB_PATH as DOC_DB_PATH
from app.db.npd import DB_PATH as NPD_DB_PATH
from app.ml.utils import get_database_engine


def test_database_connections():
    """Test all database connections."""
    print("="*70)
    print("SQLite Database Connection Test")
    print("="*70)
    
    # Test 1: Check database file exists
    print("\n1. Checking database file...")
    if NPD_DB_PATH.exists():
        print(f"   ✓ Database found: {NPD_DB_PATH}")
        print(f"   File size: {NPD_DB_PATH.stat().st_size / 1024 / 1024:.2f} MB")
    else:
        print(f"   ✗ Database NOT found: {NPD_DB_PATH}")
        return False
    
    # Test 2: Direct SQLite connection
    print("\n2. Testing direct SQLite connection...")
    try:
        conn = sqlite3.connect(NPD_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        tables = cursor.fetchall()
        print(f"   ✓ Connected successfully")
        print(f"   Found {len(tables)} tables:")
        for table in tables[:10]:  # Show first 10
            print(f"      - {table[0]}")
        if len(tables) > 10:
            print(f"      ... and {len(tables) - 10} more")
        conn.close()
    except Exception as e:
        print(f"   ✗ Connection failed: {e}")
        return False
    
    # Test 3: Test NPD tables
    print("\n3. Testing NPD tables...")
    try:
        conn = sqlite3.connect(NPD_DB_PATH)
        cursor = conn.cursor()
        
        # Check npd_input
        cursor.execute("SELECT COUNT(*) FROM npd_input")
        npd_count = cursor.fetchone()[0]
        print(f"   ✓ npd_input: {npd_count} records")
        
        # Check npd_prediction_output
        cursor.execute("SELECT COUNT(*) FROM npd_prediction_output")
        pred_count = cursor.fetchone()[0]
        print(f"   ✓ npd_prediction_output: {pred_count} records")
        
        # Check npd_similarity_details
        cursor.execute("SELECT COUNT(*) FROM npd_similarity_details")
        sim_count = cursor.fetchone()[0]
        print(f"   ✓ npd_similarity_details: {sim_count} records")
        
        conn.close()
    except Exception as e:
        print(f"   ✗ NPD table check failed: {e}")
        return False
    
    # Test 4: Test SQLAlchemy engine (for app.ml and SQL agent)
    print("\n4. Testing SQLAlchemy engine...")
    try:
        engine = get_database_engine()
        with engine.connect() as conn:
            result = conn.execute("SELECT COUNT(*) FROM npd_input")
            count = result.fetchone()[0]
            print(f"   ✓ SQLAlchemy connection works")
            print(f"   NPD records via SQLAlchemy: {count}")
    except Exception as e:
        print(f"   ✗ SQLAlchemy connection failed: {e}")
        return False
    
    # Test 5: Sample data query
    print("\n5. Testing sample data retrieval...")
    try:
        conn = sqlite3.connect(NPD_DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT npd_id, product_name, category, created_by, creation_date
            FROM npd_input
            ORDER BY creation_date DESC
            LIMIT 3
        """)
        
        rows = cursor.fetchall()
        if rows:
            print(f"   ✓ Retrieved {len(rows)} sample records:")
            for row in rows:
                print(f"      - {row[1]} ({row[2]}) - Created by {row[3]}")
        else:
            print(f"   ⚠️  No records found in npd_input")
        
        conn.close()
    except Exception as e:
        print(f"   ✗ Sample query failed: {e}")
        return False
    
    # Test 6: JSON field handling
    print("\n6. Testing JSON field handling...")
    try:
        conn = sqlite3.connect(NPD_DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT monthly_sellin_history
            FROM npd_similarity_details
            WHERE monthly_sellin_history IS NOT NULL
            LIMIT 1
        """)
        
        row = cursor.fetchone()
        if row and row[0]:
            import json
            json_data = json.loads(row[0])
            print(f"   ✓ JSON field parsed successfully")
            print(f"   Sample JSON type: {type(json_data).__name__}")
        else:
            print(f"   ⚠️  No JSON data found to test")
        
        conn.close()
    except Exception as e:
        print(f"   ✗ JSON parsing failed: {e}")
        return False
    
    print("\n" + "="*70)
    print("✅ All tests passed! SQLite migration successful.")
    print("="*70)
    print("\nNext steps:")
    print("  1. Test API endpoints: uvicorn app.main:app --reload")
    print("  2. Test NPD prediction workflow")
    print("  3. Test document upload and RAG queries")
    print("  4. Remove PostgreSQL from docker-compose.yml if all tests pass")
    print("="*70)
    
    return True


if __name__ == "__main__":
    success = test_database_connections()
    sys.exit(0 if success else 1)
