# Import all required libraries
import os
import re
import uuid
from functools import cached_property
from pathlib import Path
from typing import List, Dict, Any

# SSL certificate handling
import truststore
truststore.inject_into_ssl()

class DocumentExtractor:
    """
    A flexible document extractor using MarkItDown library.
    Supports PDF, DOCX, MD, TXT, and HTTP URLs.
    """
    
    def __init__(self, enable_plugins=False):
        self.enable_plugins = enable_plugins

    @cached_property
    def md(self):
        from markitdown import MarkItDown
        return MarkItDown(enable_plugins=self.enable_plugins)
    
    def extract_from_file(self, file_path: str) -> Dict[str, Any]:
        """Extract text from a local file."""
        try:
            if not os.path.exists(file_path):
                raise FileNotFoundError(f"File not found: {file_path}")
            
            print(f"📖 Extracting text from: {file_path}")
            result = self.md.convert(file_path)
            
            return {
                "source": file_path,
                "source_type": "file",
                "text": result.text_content,
                "title": Path(file_path).stem,
                "success": True,
                "error": None
            }
        except Exception as e:
            return {
                "source": file_path,
                "source_type": "file", 
                "text": "",
                "title": Path(file_path).stem,
                "success": False,
                "error": str(e)
            }
    
    def extract_from_url(self, url: str) -> Dict[str, Any]:
        """Extract text from a web URL."""
        try:
            print(f"🌐 Extracting text from URL: {url}")
            result = self.md.convert(url)
            
            return {
                "source": url,
                "source_type": "url",
                "text": result.text_content,
                "title": url.split("/")[-1] or url,
                "success": True,
                "error": None
            }
        except Exception as e:
            return {
                "source": url,
                "source_type": "url",
                "text": "",
                "title": url.split("/")[-1] or url,
                "success": False,
                "error": str(e)
            }

# Initialize the document extractor
# extractor = DocumentExtractor(enable_plugins=False)
# print("✅ Document extractor initialized!")

class SemanticChunker:
    """
    Advanced semantic chunking that preserves context and meaning.
    Uses multiple strategies: sentence-based, paragraph-based, and token-based splitting.
    """
    
    def __init__(self, chunk_size=500, overlap_size=50, model="gpt-4o"):
        self.chunk_size = chunk_size
        self.overlap_size = overlap_size
        self.model = model

    @cached_property
    def encoding(self):
        import tiktoken
        # Retrieval doesn't need to download a tokenizer. Load it on first upload.
        try:
            return tiktoken.encoding_for_model(self.model.split("/")[-1])
        except KeyError:
            return tiktoken.get_encoding("o200k_base")

    def count_tokens(self, text: str) -> int:
        """Count tokens in text using tiktoken."""
        return len(self.encoding.encode(text))
    
    def split_by_sentences(self, text: str) -> List[str]:
        """Split text into sentences using NLTK."""
        try:
            import nltk
            sentences = nltk.sent_tokenize(text)
            return sentences
        except Exception:
            # Fallback to simple splitting
            return re.split(r'[.!?]+', text)
    
    def split_by_paragraphs(self, text: str) -> List[str]:
        """Split text by paragraphs (double newlines)."""
        paragraphs = re.split(r'\n\s*\n', text.strip())
        return [p.strip() for p in paragraphs if p.strip()]
    
    def create_semantic_chunks(self, text: str, source: str = "") -> List[Dict[str, Any]]:
        """
        Create semantically meaningful chunks with overlap.
        
        Strategy:
        1. Split by paragraphs first (preserve document structure)
        2. If paragraph too large, split by sentences
        3. If sentence still too large, split by tokens
        4. Add overlap between chunks
        """
        
        chunks = []
        chunk_id = 0
        
        # First, split by paragraphs
        paragraphs = self.split_by_paragraphs(text)
        
        current_chunk = ""
        current_tokens = 0
        
        for paragraph in paragraphs:
            paragraph_tokens = self.count_tokens(paragraph)
            
            # If paragraph fits in current chunk
            if current_tokens + paragraph_tokens <= self.chunk_size:
                current_chunk += "\n\n" + paragraph if current_chunk else paragraph
                current_tokens += paragraph_tokens
            else:
                # Save current chunk if it has content
                if current_chunk:
                    chunks.append(self._create_chunk_dict(
                        current_chunk, chunk_id, source, current_tokens
                    ))
                    chunk_id += 1
                
                # Handle large paragraphs
                if paragraph_tokens > self.chunk_size:
                    # Split large paragraph by sentences
                    paragraph_chunks = self._split_large_text(paragraph, source, chunk_id)
                    chunks.extend(paragraph_chunks)
                    chunk_id += len(paragraph_chunks)
                    current_chunk = ""
                    current_tokens = 0
                else:
                    current_chunk = paragraph
                    current_tokens = paragraph_tokens
        
        # Add final chunk
        if current_chunk:
            chunks.append(self._create_chunk_dict(
                current_chunk, chunk_id, source, current_tokens
            ))
        
        # Add overlap between chunks
        chunks = self._add_overlap(chunks, text)
        
        print(f"✅ Created {len(chunks)} semantic chunks")
        return chunks
    
    def _create_chunk_dict(self, text: str, chunk_id: int, source: str, token_count: int = None) -> Dict[str, Any]:
        """Create a standardized chunk dictionary."""
        if token_count is None:
            token_count = self.count_tokens(text)
        
        return {
            "id": f"{source}_chunk_{chunk_id}",
            "text": text.strip(),
            "source": source,
            "chunk_index": chunk_id,
            "token_count": token_count,
            "character_count": len(text),
            "metadata": {
                "source": source,
                "chunk_id": chunk_id,
                "processing_timestamp": str(uuid.uuid4())
            }
        }
    
    def _split_large_text(self, text: str, source: str, start_id: int) -> List[Dict[str, Any]]:
        """Split large text by sentences, then by tokens if needed."""
        chunks = []
        sentences = self.split_by_sentences(text)
        
        current_chunk = ""
        current_tokens = 0
        chunk_id = start_id
        
        for sentence in sentences:
            sentence_tokens = self.count_tokens(sentence)
            
            if current_tokens + sentence_tokens <= self.chunk_size:
                current_chunk += " " + sentence if current_chunk else sentence
                current_tokens += sentence_tokens
            else:
                if current_chunk:
                    chunks.append(self._create_chunk_dict(
                        current_chunk, chunk_id, source, current_tokens
                    ))
                    chunk_id += 1
                
                # If single sentence is too large, split by tokens
                if sentence_tokens > self.chunk_size:
                    token_chunks = self._split_by_tokens(sentence, source, chunk_id)
                    chunks.extend(token_chunks)
                    chunk_id += len(token_chunks)
                    current_chunk = ""
                    current_tokens = 0
                else:
                    current_chunk = sentence
                    current_tokens = sentence_tokens
        
        if current_chunk:
            chunks.append(self._create_chunk_dict(
                current_chunk, chunk_id, source, current_tokens
            ))
        
        return chunks
    
    def _split_by_tokens(self, text: str, source: str, start_id: int) -> List[Dict[str, Any]]:
        """Split text by token count for very large sentences."""
        tokens = self.encoding.encode(text)
        chunks = []
        
        for i in range(0, len(tokens), self.chunk_size):
            chunk_tokens = tokens[i:i + self.chunk_size]
            chunk_text = self.encoding.decode(chunk_tokens)
            
            chunks.append(self._create_chunk_dict(
                chunk_text, start_id + len(chunks), source, len(chunk_tokens)
            ))
        
        return chunks
    
    def _add_overlap(self, chunks: List[Dict[str, Any]], original_text: str) -> List[Dict[str, Any]]:
        """Add overlap between consecutive chunks for better context preservation."""
        if len(chunks) <= 1:
            return chunks
        
        overlapped_chunks = []
        
        for i, chunk in enumerate(chunks):
            chunk_text = chunk["text"]
            
            # Add overlap from previous chunk
            if i > 0 and self.overlap_size > 0:
                prev_text = chunks[i-1]["text"]
                prev_sentences = self.split_by_sentences(prev_text)
                
                # Take last few sentences from previous chunk
                overlap_text = ""
                for sentence in reversed(prev_sentences):
                    if self.count_tokens(overlap_text + sentence) < self.overlap_size:
                        overlap_text = sentence + " " + overlap_text
                    else:
                        break
                
                if overlap_text.strip():
                    chunk_text = overlap_text.strip() + "\n\n" + chunk_text
            
            # Update chunk with overlap
            chunk["text"] = chunk_text
            chunk["token_count"] = self.count_tokens(chunk_text)
            chunk["character_count"] = len(chunk_text)
            
            overlapped_chunks.append(chunk)
        
        return overlapped_chunks

# # Initialize the semantic chunker
# chunker = SemanticChunker(
#     chunk_size=800,  # Tokens per chunk
#     overlap_size=150,  # Overlap tokens
#     model="gpt-3.5-turbo"
# )

# print("✅ Semantic chunker initialized!")

class RAGVectorStore:
    """
    Persistent ChromaDB vector store for RAG applications.
    Handles document indexing, storage, and retrieval with OpenAI embeddings.
    """
    
    def __init__(self, persist_directory="./chroma_db", collection_name="rag_documents", use_openai_embeddings=True):
        self.persist_directory = persist_directory
        self.collection_name = collection_name
        self.use_openai_embeddings = use_openai_embeddings
        
        # Create directory if it doesn't exist
        os.makedirs(persist_directory, exist_ok=True)
        
        # Initialize persistent ChromaDB client
        import chromadb
        self.client = chromadb.PersistentClient(path=persist_directory)
        
        # Setup embedding function
        if use_openai_embeddings:
            from chromadb.utils.embedding_functions import OpenAIEmbeddingFunction
            
            from app.core.config import OPENROUTER_API_KEY, OPENROUTER_BASE_URL, OPENROUTER_EMBEDDING_MODEL

            if not OPENROUTER_API_KEY:
                raise ValueError("Set OPENROUTER_API_KEY in backend/.env")
            self.embedding_function = OpenAIEmbeddingFunction(
                api_key=OPENROUTER_API_KEY,
                api_key_env_var="OPENROUTER_API_KEY",
                api_base=OPENROUTER_BASE_URL,
                model_name=OPENROUTER_EMBEDDING_MODEL,
            )
        else:
            self.embedding_function = None
        
        # Get or create collection
        try:
            if self.embedding_function:
                self.collection = self.client.get_collection(
                    name=collection_name,
                    embedding_function=self.embedding_function
                )
            else:
                self.collection = self.client.get_collection(name=collection_name)
            
            print(f"✅ Connected to existing collection '{collection_name}'")
            print(f"📊 Existing documents: {self.collection.count()}")
        except Exception:
            # Collection doesn't exist, create it
            if self.embedding_function:
                self.collection = self.client.create_collection(
                    name=collection_name,
                    embedding_function=self.embedding_function,
                    metadata={"description": "RAG document chunks with OpenAI embeddings"}
                )
            else:
                self.collection = self.client.create_collection(
                    name=collection_name,
                    metadata={"description": "RAG document chunks with semantic search"}
                )
            print(f"✅ Created new collection '{collection_name}'")
    
    def add_documents(self, chunks: List[Dict[str, Any]]) -> bool:
        """Add document chunks to the vector store."""
        if not chunks:
            print("❌ No chunks to add")
            return False
        
        try:
            # Prepare data for ChromaDB
            ids = [chunk["id"] for chunk in chunks]
            documents = [chunk["text"] for chunk in chunks]
            metadatas = [chunk["metadata"] for chunk in chunks]
            
            print(f"💾 Adding {len(chunks)} chunks to vector store...")
            
            # Add to collection (ChromaDB will automatically embed the documents)
            self.collection.add(
                ids=ids,
                documents=documents,
                metadatas=metadatas
            )
            
            print(f"✅ Successfully added {len(chunks)} chunks to vector store")
            print(f"📊 Total documents in collection: {self.collection.count()}")
            
            return True
            
        except Exception as e:
            print(f"❌ Error adding documents: {e}")
            return False
    
    def search(self, query: str, n_results: int = 5) -> Dict[str, Any]:
        """Search for relevant documents using semantic similarity (distance-based)."""
        try:
            print(f"🔍 Searching for: '{query}'")
            
            if self.collection.count() == 0:
                return {"query": query, "results": [], "total_results": 0}
            results = self.collection.query(
                query_texts=[query],
                n_results=n_results
            )
            
            # Format results with distance-based ranking
            formatted_results = []
            if results['ids'] and results['ids'][0]:
                for i in range(len(results['ids'][0])):
                    distance = results['distances'][0][i] if 'distances' in results else 0.0
                    formatted_results.append({
                        "id": results['ids'][0][i],
                        "text": results['documents'][0][i],
                        "metadata": results['metadatas'][0][i],
                        "distance": distance,
                        "rank": i + 1
                    })
            
            print(f"✅ Found {len(formatted_results)} relevant chunks")
            
            return {
                "query": query,
                "results": formatted_results,
                "total_results": len(formatted_results)
            }
            
        except Exception as e:
            print(f"❌ Search error: {e}")
            raise RuntimeError("Document search failed. Check the embedding model and vector storage.") from e
    
    def get_collection_stats(self) -> Dict[str, Any]:
        """Get statistics about the collection."""
        try:
            count = self.collection.count()
            
            # Get ALL documents to analyze
            all_results = self.collection.get(limit=count if count > 0 else 1)
            
            if all_results['documents']:
                avg_length = sum(len(doc) for doc in all_results['documents']) / len(all_results['documents'])
                
                # Get unique sources
                sources = set()
                for metadata in all_results['metadatas']:
                    if 'source' in metadata:
                        sources.add(metadata['source'])
            else:
                avg_length = 0
                sources = set()
            
            return {
                "total_documents": count,
                "collection_name": self.collection_name,
                "persist_directory": self.persist_directory,
                "average_document_length": avg_length,
                "unique_sources": list(sources),
                "total_sources": len(sources),
                "all_metadata": all_results['metadatas'] if all_results['metadatas'] else []
            }
        except Exception as e:
            return {"error": str(e)}
    
    def delete_collection(self):
        """Delete the entire collection (use with caution!)."""
        try:
            self.client.delete_collection(name=self.collection_name)
            print(f"🗑️  Deleted collection '{self.collection_name}'")
        except Exception as e:
            print(f"❌ Error deleting collection: {e}")
    
    def delete_by_source(self, source: str) -> bool:
        """
        Delete all chunks from a specific source document.
        
        Args:
            source: The source filename to delete
        
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            # Get all documents with matching source
            results = self.collection.get(
                where={"source": source}
            )
            
            if not results['ids']:
                print(f"⚠️  No documents found with source: {source}")
                return True
            
            # Delete all chunks from this source
            self.collection.delete(ids=results['ids'])
            print(f"✅ Deleted {len(results['ids'])} chunks from source: {source}")
            return True
            
        except Exception as e:
            print(f"❌ Error deleting by source: {e}")
            return False

# Initialize the RAG vector store
# vector_store = RAGVectorStore(
#     persist_directory="./chroma_rag_db",
#     collection_name="nishal_resume_rag"
# )

# print(f"✅ RAG Vector Store initialized!")
# print(f"📁 Persistent storage: {vector_store.persist_directory}")
# print(f"📚 Collection: {vector_store.collection_name}")
