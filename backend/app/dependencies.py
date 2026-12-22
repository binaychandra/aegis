"""Service initialization and lazy loading for RAG and LLM services."""
from app.agents.rag_agent.service import RAGService
from app.llm.llm_service import LLMService
from app.core.config import (
    RAG_PERSIST_DIRECTORY,
    RAG_UPLOADS_DIRECTORY,
    RAG_CHUNK_SIZE,
    RAG_OVERLAP_SIZE,
    RAG_USE_OPENAI_EMBEDDINGS,
    OPENROUTER_MODEL
)

# Lazy initialization - services created on first use
_rag_service = None
_llm_service = None


def get_rag_service() -> RAGService:
    """Get or create RAG service (lazy initialization)."""
    global _rag_service
    if _rag_service is None:
        _rag_service = RAGService(
            persist_directory=RAG_PERSIST_DIRECTORY,
            chunk_size=RAG_CHUNK_SIZE,
            overlap_size=RAG_OVERLAP_SIZE,
            model=OPENROUTER_MODEL,
            uploads_directory=RAG_UPLOADS_DIRECTORY,
            use_openai_embeddings=RAG_USE_OPENAI_EMBEDDINGS
        )
    return _rag_service


def get_llm_service() -> LLMService:
    """Get or create LLM service (lazy initialization)."""
    global _llm_service
    if _llm_service is None:
        _llm_service = LLMService(rag_service=get_rag_service())
    return _llm_service
