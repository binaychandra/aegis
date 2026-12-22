"""Research Agent API endpoints."""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from app.agents.research_agent import ResearchRequest, ResearchResponse
from app.agents.research_agent.config import ResearchError
import json
import logging
import asyncio

router = APIRouter(prefix="/api", tags=["research"])

# Initialize agent (singleton)
research_agent = None

def get_agent():
    """Get or create research agent instance."""
    global research_agent
    if research_agent is None:
        from app.agents.research_agent.agent import ResearchAgent
        research_agent = ResearchAgent()
    return research_agent


@router.post("/research", response_model=ResearchResponse)
def run_research(request: ResearchRequest):
    """
    Execute research and prediction pipeline.
    
    Takes a research question, performs web research, generates product configurations,
    runs ML predictions, and provides comparative analysis.
    
    **Request:**
    - question: Research question to investigate
    - created_by: User identifier (must be 'User' or 'Agent')
    
    **Response:**
    - success: Whether the pipeline completed successfully
    - research_answer: Full research report with citations
    - prediction_inputs: 3 product configurations generated
    - prediction_results: ML prediction results for each product
    - prediction_analysis: Comparative analysis and recommendations
    """
    try:
        # Validate created_by
        if request.created_by not in ['User', 'Agent']:
            raise HTTPException(
                status_code=400,
                detail="created_by must be 'User' or 'Agent'"
            )
        
        # Get agent
        agent = get_agent()
        
        # Run research
        result = agent.research(
            question=request.question,
            created_by=request.created_by
        )
        
        return ResearchResponse(
            success=True,
            research_answer=result['research_answer'],
            prediction_inputs=result['prediction_inputs'],
            prediction_results=result['prediction_results'],
            prediction_analysis=result['prediction_analysis']
        )
    
    except Exception as e:
        print(f"❌ Research error: {e}")
        return ResearchResponse(
            success=False,
            research_answer="",
            prediction_inputs=[],
            prediction_results=[],
            prediction_analysis="",
            error=str(e)
        )


@router.get("/research/health")
def health_check():
    """Check if research agent is initialized and ready."""
    try:
        agent = get_agent()
        return {
            "status": "healthy",
            "agent_initialized": agent is not None,
            "message": "Research agent is ready"
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "agent_initialized": False,
            "error": str(e)
        }


@router.post("/research/stream")
async def stream_research(request: ResearchRequest):
    """
    Stream research progress in real-time using Server-Sent Events.
    
    Yields events for each step:
    - queries_generated: Search queries identified
    - sources_found: Number of sources retrieved
    - report_ready: Research report completed (includes file path)
    - scenarios_generated: Product scenarios created
    - predictions_complete: ML predictions finished
    - analysis_complete: Final analysis ready
    - error: If any error occurs
    - done: Stream completion
    
    **Request:**
    - question: Research question to investigate
    - created_by: User identifier (must be 'User' or 'Agent')
    """
    try:
        # Validate created_by
        if request.created_by not in ['User', 'Agent']:
            raise HTTPException(
                status_code=400,
                detail="created_by must be 'User' or 'Agent'"
            )
        
        async def event_generator():
            """Generate SSE formatted events from research stream."""
            try:
                agent = await asyncio.to_thread(get_agent)
                
                # Stream research progress
                async for event in agent.research_stream(
                    question=request.question,
                    created_by=request.created_by
                ):
                    # Format as SSE event
                    event_data = json.dumps(event)
                    yield f"data: {event_data}\n\n"
                
                # Send completion event
                yield f"data: {json.dumps({'event': 'done'})}\n\n"
                
            except Exception as e:
                logging.getLogger(__name__).exception("NPD research stream failed")
                # Only expose messages intended for chat, never raw provider errors.
                error_event = {
                    'event': 'error',
                    'error': str(e) if isinstance(e, ResearchError) else "Research failed. Check the backend logs for details."
                }
                yield f"data: {json.dumps(error_event)}\n\n"
        
        return StreamingResponse(
            event_generator(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no"  # Disable nginx buffering
            }
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
