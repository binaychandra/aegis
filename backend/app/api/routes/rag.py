"""RAG (Retrieval-Augmented Generation) API endpoints."""
import os
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse

from app.schemas import UploadResponse, URLUploadRequest, QueryRequest, QueryResponse
from app.dependencies import get_rag_service
from app.db.documents import insert_document

router = APIRouter(prefix="/api/rag", tags=["rag"])


@router.post("/upload", response_model=UploadResponse)
async def upload_document(
    file: UploadFile = File(...), 
    collection: str = Form("documents"),
    description: str = Form("")
):
    """
    Upload a document (PDF, DOCX, TXT, etc.) and store it in the vector database.
    Returns chunking statistics and storage confirmation.
    """
    try:
        rag_service = get_rag_service()
        
        # Read file content
        content = await file.read()
        
        # Save, extract, chunk and embed off the event loop (can take a while for large files)
        temp_file_path = rag_service.save_uploaded_file(content, file.filename)
        try:
            result = await run_in_threadpool(
                rag_service.process_and_store_document,
                file_path=temp_file_path,
                source_name=file.filename,
                collection_name=collection
            )
        finally:
            rag_service.cleanup_temp_file(temp_file_path)
        
        # Check if processing was successful
        if not result["success"]:
            raise HTTPException(status_code=400, detail=result.get("error", "Processing failed"))
        
        # Store metadata in SQLite
        file_extension = file.filename.split('.')[-1].lower() if '.' in file.filename else 'unknown'
        indexed_at = datetime.now()
        
        try:
            doc_id = insert_document(
                upload_response=result,
                file_size=len(content),
                file_type=file_extension,
                description=description if description else None
            )
            print(f"Database insert result: {doc_id}")
        except Exception as db_error:
            print(f"Warning: Failed to save to database: {db_error}")
            # Continue anyway - don't fail the upload if database insert fails
        
        return UploadResponse(
            success=result["success"],
            message=result["message"],
            chunks_count=result["chunks_count"],
            total_documents=result["total_documents"],
            stats=result["stats"],
            file_path=result.get("file_path"),
            filename=result.get("filename"),
            collection=result["collection"],
            indexed_at=indexed_at.isoformat(),
            description=description if description else None
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/upload/url", response_model=UploadResponse)
def upload_url(request: URLUploadRequest):
    """
    Process a URL and store its content in the vector database.
    Returns chunking statistics and storage confirmation.
    """
    try:
        rag_service = get_rag_service()
        
        # Process and store the URL content
        result = rag_service.process_and_store_url(
            url=request.url,
            collection_name=request.collection
        )
        
        # Check if processing was successful
        if not result["success"]:
            raise HTTPException(status_code=400, detail=result.get("error", "Processing failed"))
        
        # Store metadata in SQLite
        indexed_at = datetime.now()
        
        # Prepare response with filename for database
        result['filename'] = request.url  # URL endpoints don't have filename, use URL as filename
        result['file_path'] = request.url
        
        try:
            doc_id = insert_document(
                upload_response=result,
                file_size=0,
                file_type='url',
                description=request.description
            )
            print(f"Database insert result for URL: {doc_id}")
        except Exception as db_error:
            print(f"Warning: Failed to save URL to database: {db_error}")
            # Continue anyway - don't fail the upload if database insert fails
        
        return UploadResponse(
            success=result["success"],
            message=result["message"],
            chunks_count=result["chunks_count"],
            total_documents=result["total_documents"],
            stats=result["stats"],
            file_path=result.get("url"),
            filename=request.url,
            collection=result["collection"],
            indexed_at=indexed_at.isoformat(),
            description=request.description
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/query", response_model=QueryResponse)
def query_documents(request: QueryRequest):
    """
    Query the vector database to find similar document chunks.
    Returns ranked results with similarity scores.
    """
    try:
        rag_service = get_rag_service()
        
        # Query the documents
        result = rag_service.query_documents(
            query=request.query,
            collection_name=request.collection,
            max_results=request.max_results
        )
        
        # Check if query was successful
        if not result["success"]:
            raise HTTPException(status_code=400, detail=result.get("error", "Query failed"))
        
        return QueryResponse(
            query=result["query"],
            results=result["results"],
            total_results=result["total_results"],
            collection=result["collection"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats")
async def get_vector_store_stats(collection: str = "documents"):
    """Get statistics about the vector store."""
    try:
        rag_service = get_rag_service()
        result = rag_service.get_statistics(collection_name=collection)
        
        if not result["success"]:
            raise HTTPException(status_code=500, detail=result.get("error", "Failed to get stats"))
        
        return {
            "success": True,
            "stats": result["stats"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/collections")
async def list_collections():
    """Get list of available collection categories."""
    try:
        rag_service = get_rag_service()
        result = rag_service.list_collections()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/files")
async def list_uploaded_files():
    """Get list of all uploaded files."""
    try:
        rag_service = get_rag_service()
        files = rag_service.list_uploaded_files()
        return {
            "success": True,
            "files": files,
            "total_files": len(files)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/files/{filename}")
async def get_uploaded_file(filename: str):
    """Download or view an uploaded file."""
    try:
        rag_service = get_rag_service()
        file_path = rag_service.get_file_path(filename)
        
        if not file_path:
            raise HTTPException(status_code=404, detail="File not found")
        
        return FileResponse(
            path=file_path,
            filename=filename,
            media_type="application/octet-stream"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

