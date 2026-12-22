"""LLM (Large Language Model) API endpoints."""
import asyncio
import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.schemas import LLMQueryRequest, LLMQueryResponse
from app.dependencies import get_llm_service, get_rag_service
from app.llm.llm_operations import get_llm_response_stream
from app.llm.prompts import RAG_ANSWER_PROMPT, GENERAL_CHAT_PROMPT

router = APIRouter(prefix="/api/llm", tags=["llm"])


@router.post("/answer/stream")
def llm_answer_question_stream(request: LLMQueryRequest):
    """
    Answer a question using LLM with streaming response and optional RAG context.
    """
    # Sync generator: Starlette iterates it in a worker thread, so the blocking
    # vector search and OpenAI stream don't stall the event loop.
    def generate_response():
        try:
            if request.use_rag:
                # Get RAG context
                retrieval_result = get_rag_service().query_documents(
                    query=request.question,
                    collection_name=request.collection,
                    max_results=request.max_context_chunks
                )
                
                if retrieval_result["success"] and retrieval_result["results"]:
                    # Format context
                    context = "\n\n".join([
                        f"Source: {chunk.get('source', 'Unknown')}\n{chunk.get('text', '')}"
                        for chunk in retrieval_result["results"]
                    ])
                    
                    prompt = RAG_ANSWER_PROMPT.format(
                        context=context,
                        question=request.question
                    )
                    
                    # Send sources first
                    sources = list(set([chunk.get('source', 'Unknown') for chunk in retrieval_result["results"]]))
                    yield f"data: {json.dumps({'type': 'sources', 'sources': sources})}\n\n"
                else:
                    message = "No matching documents found. Upload a file in Knowledge Base or select a different collection."
                    yield f"data: {json.dumps({'type': 'content', 'content': message})}\n\n"
                    yield 'data: {"type": "done"}\n\n'
                    return
            else:
                prompt = GENERAL_CHAT_PROMPT.format(question=request.question)
            
            # Stream LLM response
            for chunk in get_llm_response_stream(prompt, temperature=0.7):
                yield f"data: {json.dumps({'type': 'content', 'content': chunk})}\n\n"
            
            # Send completion signal
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
            
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'error': str(e)})}\n\n"
    
    return StreamingResponse(
        generate_response(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@router.post("/answer", response_model=LLMQueryResponse)
def llm_answer_question(request: LLMQueryRequest):
    """
    Answer a question using LLM with optional RAG context.
    """
    try:
        llm_service = get_llm_service()
        
        if request.use_rag:
            result = llm_service.answer_with_rag(
                question=request.question,
                collection_name=request.collection,
                max_context_chunks=request.max_context_chunks
            )
        else:
            result = llm_service.answer_general(question=request.question)
        
        return LLMQueryResponse(
            success=result["success"],
            question=result["question"],
            answer=result["answer"],
            sources=result.get("sources", []),
            num_sources=result.get("num_sources", 0),
            used_rag=result["used_rag"],
            collection=result.get("collection")
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/database/answer/stream")
async def llm_database_stream(request: LLMQueryRequest):
    """
    Answer a question about database using SQL agent with streaming response.
    """
    async def generate_response():
        try:
            from app.agents.sql_agent import query_database

            # The SQL agent is blocking (several LLM calls); run it off the event loop
            result = await asyncio.to_thread(query_database, request.question)
            
            # Re-chunk the finished answer for a typing effect without adding noticeable delay
            if result:
                chunk_size = 40
                for i in range(0, len(result), chunk_size):
                    chunk = result[i:i + chunk_size]
                    yield f"data: {json.dumps({'type': 'content', 'content': chunk})}\n\n"
                    await asyncio.sleep(0.01)
                
                # Send completion signal
                yield f"data: {json.dumps({'type': 'done'})}\n\n"
            else:
                yield f"data: {json.dumps({'type': 'error', 'error': 'No result from database query'})}\n\n"
            
        except Exception as e:
            error_msg = f"Database query error: {str(e)}"
            yield f"data: {json.dumps({'type': 'error', 'error': error_msg})}\n\n"
    
    return StreamingResponse(generate_response(), media_type="text/event-stream")
