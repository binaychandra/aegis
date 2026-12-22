"""
RAG Service Layer
Handles all RAG-related business logic for document processing and querying.
"""

import os
import shutil
from tempfile import NamedTemporaryFile
from datetime import datetime
from typing import Dict, Any, List
from pathlib import Path

from app.core.paths import DEFAULT_CHROMA_DIR, DEFAULT_UPLOADS_DIR
from .vectordb import DocumentExtractor, SemanticChunker, RAGVectorStore

# Predefined collection categories
COLLECTION_CATEGORIES = {
    "documents": "General documents and files",
    "urls": "Web pages and online content",
    "code": "Code snippets and technical documentation",
    "research": "Research papers and articles",
    "support": "Support documentation and FAQs"
}


class RAGService:
    """
    Service class for RAG operations.
    Provides high-level methods for document upload and querying.
    """
    
    def __init__(
        self,
        persist_directory: str = str(DEFAULT_CHROMA_DIR),
        chunk_size: int = 400,
        overlap_size: int = 50,
        model: str = "gpt-4o",
        uploads_directory: str = str(DEFAULT_UPLOADS_DIR),
        use_openai_embeddings: bool = True
    ):
        """Initialize RAG service with configuration."""
        self.extractor = DocumentExtractor()
        self.chunker = SemanticChunker(
            chunk_size=chunk_size,
            overlap_size=overlap_size,
            model=model
        )
        self.persist_directory = persist_directory
        self.uploads_directory = uploads_directory
        self.use_openai_embeddings = use_openai_embeddings
        
        # Create uploads directory if it doesn't exist
        os.makedirs(uploads_directory, exist_ok=True)
        
        # Cache for vector stores (lazy initialization)
        self._vector_stores: Dict[str, RAGVectorStore] = {}
    
    def get_vector_store(self, collection_name: str = "documents") -> RAGVectorStore:
        """
        Get or create vector store for a collection (lazy initialization).
        
        Args:
            collection_name: Name of the collection category
            
        Returns:
            RAGVectorStore instance
        """
        if collection_name not in COLLECTION_CATEGORIES:
            collection_name = "documents"
        
        if collection_name not in self._vector_stores:
            self._vector_stores[collection_name] = RAGVectorStore(
                persist_directory=self.persist_directory,
                collection_name=collection_name,
                use_openai_embeddings=self.use_openai_embeddings
            )
        
        return self._vector_stores[collection_name]
    
    def process_and_store_document(
        self,
        file_path: str,
        source_name: str,
        collection_name: str = "documents",
        save_file: bool = True
    ) -> Dict[str, Any]:
        """
        Process a document file and store it in the vector database.
        
        Args:
            file_path: Path to the document file
            source_name: Name to use as source identifier
            collection_name: Collection category to store in
            save_file: Whether to save a permanent copy of the file
            
        Returns:
            Dictionary with success status, message, and statistics
        """
        # Get or create vector store for collection
        vector_store = self.get_vector_store(collection_name)
        
        # Save a permanent copy of the uploaded file
        saved_file_path = None
        if save_file:
            saved_file_path = self._save_permanent_file(file_path, source_name)
        
        # Extract text from the document
        document_data = self.extractor.extract_from_file(file_path)
        
        if not document_data["success"]:
            return {
                "success": False,
                "error": f"Failed to extract text: {document_data['error']}",
                "chunks_count": 0,
                "total_documents": 0,
                "stats": {},
                "collection": collection_name
            }
        
        extracted_text = document_data["text"]
        
        # Create semantic chunks
        chunks = self.chunker.create_semantic_chunks(
            text=extracted_text,
            source=source_name
        )
        
        if not chunks:
            return {
                "success": False,
                "error": "No chunks created from document",
                "chunks_count": 0,
                "total_documents": 0,
                "stats": {},
                "collection": collection_name
            }
        
        # Add to vector store
        success = vector_store.add_documents(chunks)
        
        if not success:
            return {
                "success": False,
                "error": "Failed to add documents to vector store",
                "chunks_count": 0,
                "total_documents": 0,
                "stats": {},
                "collection": collection_name
            }
        
        # Get collection statistics
        collection_stats = vector_store.get_collection_stats()
        
        # Calculate chunk statistics
        chunk_stats = {
            "avg_tokens": sum(c['token_count'] for c in chunks) / len(chunks),
            "avg_characters": sum(c['character_count'] for c in chunks) / len(chunks),
            "total_chunks": len(chunks)
        }
        
        return {
            "success": True,
            "message": f"Successfully processed {source_name}",
            "chunks_count": len(chunks),
            "total_documents": collection_stats.get("total_documents", 0),
            "stats": chunk_stats,
            "file_path": saved_file_path,
            "filename": source_name,
            "collection": collection_name
        }
    
    def process_and_store_url(
        self,
        url: str,
        collection_name: str = "documents"
    ) -> Dict[str, Any]:
        """
        Process a URL and store its content in the vector database.
        
        Args:
            url: URL to process
            collection_name: Collection category to store in
            
        Returns:
            Dictionary with success status, message, and statistics
        """
        # Get or create vector store for collection
        vector_store = self.get_vector_store(collection_name)
        
        # Extract text from URL
        document_data = self.extractor.extract_from_url(url)
        
        if not document_data["success"]:
            return {
                "success": False,
                "error": f"Failed to extract text from URL: {document_data['error']}",
                "chunks_count": 0,
                "total_documents": 0,
                "stats": {},
                "collection": collection_name
            }
        
        extracted_text = document_data["text"]
        
        # Create semantic chunks
        chunks = self.chunker.create_semantic_chunks(
            text=extracted_text,
            source=url
        )
        
        if not chunks:
            return {
                "success": False,
                "error": "No chunks created from URL content",
                "chunks_count": 0,
                "total_documents": 0,
                "stats": {},
                "collection": collection_name
            }
        
        # Add to vector store
        success = vector_store.add_documents(chunks)
        
        if not success:
            return {
                "success": False,
                "error": "Failed to add documents to vector store",
                "chunks_count": 0,
                "total_documents": 0,
                "stats": {},
                "collection": collection_name
            }
        
        # Get collection statistics
        collection_stats = vector_store.get_collection_stats()
        
        # Calculate chunk statistics
        chunk_stats = {
            "avg_tokens": sum(c['token_count'] for c in chunks) / len(chunks),
            "avg_characters": sum(c['character_count'] for c in chunks) / len(chunks),
            "total_chunks": len(chunks)
        }
        
        return {
            "success": True,
            "message": f"Successfully processed URL: {url}",
            "chunks_count": len(chunks),
            "total_documents": collection_stats.get("total_documents", 0),
            "stats": chunk_stats,
            "url": url,
            "collection": collection_name
        }
    
    def query_documents(
        self,
        query: str,
        collection_name: str = "documents",
        max_results: int = 3
    ) -> Dict[str, Any]:
        """
        Query the vector database for similar document chunks.
        
        Args:
            query: Search query string
            collection_name: Collection category to search in
            max_results: Maximum number of results to return
            
        Returns:
            Dictionary with query results and metadata
        """
        if not query.strip():
            return {
                "success": False,
                "error": "Query cannot be empty",
                "query": query,
                "results": [],
                "total_results": 0,
                "collection": collection_name
            }
        
        # Get vector store for collection
        vector_store = self.get_vector_store(collection_name)
        
        # Search vector store
        search_results = vector_store.search(
            query=query,
            n_results=max_results
        )
        
        # Format results
        formatted_results = []
        for result in search_results["results"]:
            formatted_results.append({
                "text": result["text"],
                "source": result["metadata"].get("source", "unknown"),
                "chunk_id": result["metadata"].get("chunk_id", 0),
                "distance": result.get("distance", 0.0),
                "rank": result.get("rank", 0)
            })
        
        return {
            "success": True,
            "query": query,
            "results": formatted_results,
            "total_results": len(formatted_results),
            "collection": collection_name
        }
    
    def get_statistics(self, collection_name: str = "documents") -> Dict[str, Any]:
        """
        Get statistics about the vector store.
        
        Args:
            collection_name: Collection category to get stats for
            
        Returns:
            Dictionary with collection statistics
        """
        try:
            vector_store = self.get_vector_store(collection_name)
            stats = vector_store.get_collection_stats()
            return {
                "success": True,
                "stats": stats,
                "collection": collection_name
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "stats": {},
                "collection": collection_name
            }
    
    def list_collections(self) -> Dict[str, Any]:
        """
        List all available collection categories.
        
        Returns:
            Dictionary with collection information
        """
        return {
            "success": True,
            "collections": COLLECTION_CATEGORIES
        }
    
    @staticmethod
    def save_uploaded_file(file_content: bytes, filename: str) -> str:
        """
        Save uploaded file to temporary location.
        
        Args:
            file_content: File content as bytes
            filename: Name of the file
            
        Returns:
            Path to saved file
        """
        # The container runs as an unprivileged user with read-only app code.
        with NamedTemporaryFile(suffix=Path(filename).suffix, delete=False) as f:
            f.write(file_content)
        return f.name
    
    def _save_permanent_file(self, temp_path: str, filename: str) -> str:
        """
        Save uploaded file to permanent storage.
        
        Args:
            temp_path: Path to the temporary file
            filename: Original filename
            
        Returns:
            Path to saved file
        """
        # Create unique filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        file_ext = Path(filename).suffix
        file_stem = Path(filename).stem
        unique_filename = f"{file_stem}_{timestamp}{file_ext}"
        
        # Save to uploads directory
        permanent_path = os.path.join(self.uploads_directory, unique_filename)
        shutil.copy2(temp_path, permanent_path)
        
        return permanent_path
    
    def list_uploaded_files(self) -> List[Dict[str, Any]]:
        """
        List all uploaded files with metadata.
        
        Returns:
            List of file metadata dictionaries
        """
        files = []
        
        if not os.path.exists(self.uploads_directory):
            return files
        
        for filename in os.listdir(self.uploads_directory):
            file_path = os.path.join(self.uploads_directory, filename)
            if os.path.isfile(file_path):
                stat = os.stat(file_path)
                files.append({
                    "filename": filename,
                    "path": file_path,
                    "size": stat.st_size,
                    "uploaded_at": datetime.fromtimestamp(stat.st_mtime).isoformat(),
                    "extension": Path(filename).suffix
                })
        
        # Sort by upload time, newest first
        files.sort(key=lambda x: x["uploaded_at"], reverse=True)
        return files
    
    def get_file_path(self, filename: str) -> str:
        """
        Get the full path to an uploaded file.
        
        Args:
            filename: Name of the file
            
        Returns:
            Full path to the file, or None if not found
        """
        file_path = os.path.join(self.uploads_directory, filename)
        return file_path if os.path.exists(file_path) else None
    
    @staticmethod
    def cleanup_temp_file(file_path: str) -> None:
        """
        Remove temporary file if it exists.
        
        Args:
            file_path: Path to the file to remove
        """
        if os.path.exists(file_path):
            os.remove(file_path)
