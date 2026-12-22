"""
Database module for storing and retrieving document metadata.
Handles SQLite operations for the Knowledge Base.
"""
import sqlite3
from datetime import datetime
import json
from typing import Optional, List, Dict, Any
import os

from app.core.paths import DB_PATH


def insert_document(
    upload_response: Dict[str, Any],
    file_size: int = 0,
    file_type: str = 'unknown',
    description: Optional[str] = None
) -> Optional[int]:
    """
    Insert document metadata from API response into database.
    
    Args:
        upload_response: Dictionary containing API response
        file_size: Size of the file in bytes
        file_type: Type of file (pdf, docx, url, etc.)
        description: Optional description of the document
    
    Returns:
        document_id: ID of the inserted document, or None if failed
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        insert_query = """
        INSERT INTO documents (
            filename, file_path, file_type, file_size, collection,
            status, chunks_count, stats, description, indexed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
        
        cursor.execute(insert_query, (
            upload_response.get('filename'),
            upload_response.get('file_path'),
            file_type,
            file_size,
            upload_response.get('collection', 'documents'),
            'indexed' if upload_response.get('success') else 'failed',
            upload_response.get('chunks_count', 0),
            json.dumps(upload_response.get('stats', {})),
            description,
            datetime.now().isoformat()
        ))
        
        document_id = cursor.lastrowid
        conn.commit()
        
        print(f"✅ Document inserted with ID: {document_id}")
        return document_id
        
    except Exception as e:
        if conn:
            conn.rollback()
        print(f"❌ Error inserting document: {e}")
        return None
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def get_all_documents(collection: Optional[str] = None, limit: int = 100) -> List[Dict[str, Any]]:
    """
    Retrieve all documents from the database.
    
    Args:
        collection: Filter by collection name (optional)
        limit: Maximum number of documents to return
    
    Returns:
        List of document dictionaries
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        if collection:
            query = """
            SELECT id, filename, file_path, file_type, file_size, collection,
                   status, description, chunks_count, stats, error_message, indexed_at
            FROM documents
            WHERE collection = ?
            ORDER BY indexed_at DESC
            LIMIT ?;
            """
            cursor.execute(query, (collection, limit))
        else:
            query = """
            SELECT id, filename, file_path, file_type, file_size, collection,
                   status, description, chunks_count, stats, error_message, indexed_at
            FROM documents
            ORDER BY indexed_at DESC
            LIMIT ?;
            """
            cursor.execute(query, (limit,))
        
        columns = [desc[0] for desc in cursor.description]
        documents = []
        
        for row in cursor.fetchall():
            doc = dict(zip(columns, row))
            # Timestamp is already in ISO format in SQLite (TEXT)
            # No conversion needed
            documents.append(doc)
        
        print(f"✅ Retrieved {len(documents)} documents")
        return documents
        
    except Exception as e:
        print(f"❌ Error retrieving documents: {e}")
        return []
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def get_collection_stats() -> List[Dict[str, Any]]:
    """
    Get statistics for each collection.
    
    Returns:
        List of dictionaries with collection statistics
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        query = """
        SELECT 
            collection,
            COUNT(*) as total_documents,
            SUM(chunks_count) as total_chunks,
            SUM(file_size) as total_size,
            COUNT(CASE WHEN status = 'indexed' THEN 1 END) as indexed_count,
            COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count
        FROM documents
        GROUP BY collection
        ORDER BY collection;
        """
        
        cursor.execute(query)
        columns = [desc[0] for desc in cursor.description]
        stats = []
        
        for row in cursor.fetchall():
            stats.append(dict(zip(columns, row)))
        
        print(f"✅ Retrieved stats for {len(stats)} collections")
        return stats
        
    except Exception as e:
        print(f"❌ Error retrieving stats: {e}")
        return []
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def delete_document(document_id: int) -> Dict[str, Any]:
    """
    Delete document metadata from database.
    
    Args:
        document_id: ID of the document to delete
    
    Returns:
        Dictionary with document info (filename, collection) for ChromaDB deletion
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # First get the document info before deleting
        select_query = "SELECT filename, collection FROM documents WHERE id = ?;"
        cursor.execute(select_query, (document_id,))
        result = cursor.fetchone()
        
        if not result:
            return {'success': False, 'error': 'Document not found'}
        
        filename, collection = result
        
        # Delete the document
        delete_query = "DELETE FROM documents WHERE id = ?;"
        cursor.execute(delete_query, (document_id,))
        conn.commit()
        
        print(f"✅ Document {document_id} deleted from database")
        return {
            'success': True,
            'filename': filename,
            'collection': collection
        }
        
    except Exception as e:
        if conn:
            conn.rollback()
        print(f"❌ Error deleting document: {e}")
        return {'success': False, 'error': str(e)}
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
