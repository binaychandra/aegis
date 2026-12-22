"""
LLM Service Layer
Handles LLM-based operations with RAG integration.
"""

from typing import Dict, Any
from app.llm.llm_operations import rag_answer, get_llm_response
from app.llm.prompts import RAG_ANSWER_PROMPT, GENERAL_CHAT_PROMPT
from app.agents.rag_agent.service import RAGService

class LLMService:
    """
    Service class for LLM operations with RAG support.
    """
    
    def __init__(self, rag_service: RAGService):
        """
        Initialize LLM service.
        
        Args:
            rag_service: RAG service instance for document retrieval
        """
        self.rag_service = rag_service
    
    def answer_with_rag(
        self,
        question: str,
        collection_name: str = "documents",
        max_context_chunks: int = 3
    ) -> Dict[str, Any]:
        """
        Answer question using RAG (retrieve relevant context then generate answer).
        
        Args:
            question: User question
            collection_name: Collection to search for context
            max_context_chunks: Maximum number of context chunks to retrieve
            
        Returns:
            Dictionary with answer and metadata
        """
        # Query vector database for relevant context
        retrieval_result = self.rag_service.query_documents(
            query=question,
            collection_name=collection_name,
            max_results=max_context_chunks
        )
        
        if not retrieval_result["success"] or not retrieval_result["results"]:
            # No context found, answer without RAG
            return {
                "success": True,
                "question": question,
                "answer": "I don't have enough context in my knowledge base to answer this question accurately. Please provide more information or upload relevant documents.",
                "sources": [],
                "num_sources": 0,
                "collection": collection_name,
                "used_rag": False
            }
        
        # Generate answer using retrieved context
        llm_result = rag_answer(
            question=question,
            context_chunks=retrieval_result["results"],
            prompt_template=RAG_ANSWER_PROMPT
        )
        
        return {
            "success": True,
            "question": llm_result["question"],
            "answer": llm_result["answer"],
            "sources": llm_result["sources"],
            "num_sources": llm_result["num_sources"],
            "collection": collection_name,
            "used_rag": True,
            "context_chunks": retrieval_result["results"]
        }
    
    def answer_general(self, question: str) -> Dict[str, Any]:
        """
        Answer question without RAG (general chat).
        
        Args:
            question: User question
            
        Returns:
            Dictionary with answer
        """
        prompt = GENERAL_CHAT_PROMPT.format(question=question)
        answer = get_llm_response(prompt, temperature=0.7)
        
        return {
            "success": True,
            "question": question,
            "answer": answer,
            "used_rag": False
        }
