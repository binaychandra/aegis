"""Documents management API endpoints."""
import os
from typing import Optional
from fastapi import APIRouter, HTTPException

from app.db.documents import get_all_documents, delete_document
from app.dependencies import get_rag_service

router = APIRouter(prefix="/api", tags=["documents"])


@router.get("/documents")
async def get_documents(collection: Optional[str] = None, limit: int = 100):
    """
    Retrieve all documents from the database.
    Used to populate the Knowledge Base table.
    """
    try:
        documents = get_all_documents(collection=collection, limit=limit)
        
        # Add view_url for each document
        for doc in documents:
            if doc.get('file_type') == 'url':
                doc['view_url'] = doc.get('file_path') or doc.get('filename')
            else:
                file_path = doc.get('file_path', '')
                if file_path and file_path.startswith('./uploads/'):
                    file_url_path = file_path.replace('./uploads/', '')
                    doc['view_url'] = f"http://localhost:8000/uploads/{file_url_path}"
                elif file_path:
                    filename = os.path.basename(file_path)
                    doc['view_url'] = f"http://localhost:8000/uploads/{filename}"
                else:
                    doc['view_url'] = None
        
        return {"success": True, "documents": documents, "total": len(documents)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/documents/{document_id}")
async def delete_document_endpoint(document_id: int):
    """Delete a document from database and ChromaDB."""
    try:
        result = delete_document(document_id)
        
        if not result.get('success'):
            raise HTTPException(status_code=404, detail=result.get('error', 'Document not found'))
        
        # Delete from ChromaDB
        try:
            rag_service = get_rag_service()
            vector_store = rag_service.get_vector_store(result['collection'])
            vector_store.delete_by_source(result['filename'])
        except Exception as e:
            print(f"⚠️  Warning: Could not delete from ChromaDB: {e}")
        
        return {"success": True, "message": "Document deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
