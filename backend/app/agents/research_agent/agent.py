"""Research Agent - Main workflow orchestrator."""

import truststore
truststore.inject_into_ssl()

from typing import TypedDict, List, Annotated, Iterator, Dict, Any, AsyncIterator
from datetime import datetime
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, AnyMessage
from langgraph.graph import StateGraph, START, END, add_messages
from tavily import TavilyClient
import os
import json
import asyncio

from app.core.config import OPENROUTER_BASE_URL, OPENROUTER_MODEL, RAG_UPLOADS_DIRECTORY
from .config import research_key
from .nodes import (
    generate_queries,
    web_research,
    synthesize_answer,
    generate_prediction_inputs,
    run_predictions,
    analyze_predictions
)


def sanitize_for_json(obj):
    """Convert complex objects to JSON-serializable format."""
    if isinstance(obj, dict):
        return {k: sanitize_for_json(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [sanitize_for_json(item) for item in obj]
    elif isinstance(obj, (datetime,)):
        return obj.isoformat()
    elif hasattr(obj, '__dict__'):
        # Convert objects to dict
        return sanitize_for_json(obj.__dict__)
    elif isinstance(obj, (str, int, float, bool, type(None))):
        return obj
    else:
        # Fallback: convert to string
        return str(obj)


class ResearchState(TypedDict):
    """State for the research workflow."""
    messages: Annotated[List[AnyMessage], add_messages]
    search_queries: List[str]
    search_results: List[dict]
    final_answer: str
    prediction_inputs: List[dict]
    prediction_results: List[dict]
    prediction_analysis: str
    created_by: str


class ResearchAgent:
    """Research Agent with web research + ML prediction pipeline."""
    
    def __init__(self):
        """Initialize LLM, Tavily client, and workflow."""
        
        openrouter_key = research_key("OPENROUTER_API_KEY")
        tavily_key = research_key("TAVILY_API_KEY")
        self.llm = ChatOpenAI(
            model=OPENROUTER_MODEL,
            api_key=openrouter_key,
            base_url=OPENROUTER_BASE_URL,
            temperature=0.7,
        )

        # Initialize Tavily
        self.tavily_client = TavilyClient(api_key=tavily_key)
        
        # Build workflow
        self.workflow = self._build_workflow()
    
    def _build_workflow(self) -> StateGraph:
        """Build LangGraph workflow."""
        workflow = StateGraph(ResearchState)
        
        # Add nodes with bound dependencies
        workflow.add_node("generate_queries", lambda state: generate_queries(state, self.llm))
        workflow.add_node("web_research", lambda state: web_research(state, self.tavily_client))
        workflow.add_node("synthesize_answer", lambda state: synthesize_answer(state, self.llm))
        workflow.add_node("generate_prediction_inputs", lambda state: generate_prediction_inputs(state, self.llm))
        workflow.add_node("run_predictions", run_predictions)
        workflow.add_node("analyze_predictions", lambda state: analyze_predictions(state, self.llm))
        
        # Define edges
        workflow.add_edge(START, "generate_queries")
        workflow.add_edge("generate_queries", "web_research")
        workflow.add_edge("web_research", "synthesize_answer")
        workflow.add_edge("synthesize_answer", "generate_prediction_inputs")
        workflow.add_edge("generate_prediction_inputs", "run_predictions")
        workflow.add_edge("run_predictions", "analyze_predictions")
        workflow.add_edge("analyze_predictions", END)
        
        return workflow.compile()
    
    def research(self, question: str, created_by: str = "Agent") -> dict:
        """
        Execute complete research and prediction pipeline.
        
        Args:
            question: Research question
            created_by: User identifier (must be 'User' or 'Agent')
        
        Returns:
            dict: {
                'research_answer': Full research report,
                'prediction_inputs': 3 product configurations,
                'prediction_results': ML predictions,
                'prediction_analysis': Comparative analysis
            }
        """
        print("\n" + "="*80)
        print("🔬 RESEARCH & PREDICTION PIPELINE")
        print("="*80)
        print(f"Question: {question}")
        print(f"User: {created_by}")
        print("="*80)
        
        # Run pipeline
        result = self.workflow.invoke({
            "messages": [HumanMessage(content=question)],
            "created_by": created_by
        })
        
        print("\n" + "="*80)
        print("✅ PIPELINE COMPLETE")
        print("="*80)
        
        return {
            "research_answer": result["final_answer"],
            "prediction_inputs": result.get("prediction_inputs", []),
            "prediction_results": result.get("prediction_results", []),
            "prediction_analysis": result.get("prediction_analysis", "")
        }
    
    async def _stream_updates_in_thread(self, initial_state: dict) -> AsyncIterator[Dict[str, Any]]:
        """
        Run the synchronous LangGraph stream in a single worker thread and relay
        each node update, so the blocking LLM/Tavily calls don't freeze the event loop.
        """
        loop = asyncio.get_running_loop()
        queue: asyncio.Queue = asyncio.Queue()
        done = object()

        def produce():
            try:
                for chunk in self.workflow.stream(initial_state, stream_mode="updates"):
                    loop.call_soon_threadsafe(queue.put_nowait, chunk)
            except Exception as e:
                loop.call_soon_threadsafe(queue.put_nowait, e)
            finally:
                loop.call_soon_threadsafe(queue.put_nowait, done)

        loop.run_in_executor(None, produce)
        while True:
            item = await queue.get()
            if item is done:
                break
            if isinstance(item, Exception):
                raise item
            yield item

    async def research_stream(self, question: str, created_by: str = "Agent") -> AsyncIterator[Dict[str, Any]]:
        """
        Execute research with streaming updates.
        
        Yields events for each node completion with intermediate results.
        Event types:
        - queries_generated: Search queries identified
        - sources_found: Number of sources retrieved
        - report_ready: Research report completed (includes file path)
        - scenarios_generated: Product scenarios created
        - predictions_complete: ML predictions finished
        - analysis_complete: Final analysis ready
        """
        initial_state = {
            "messages": [HumanMessage(content=question)],
            "created_by": created_by
        }
        
        # Track state for markdown saving
        final_state = {}
        
        # Stream in "updates" mode - yields state changes after each node
        async for chunk in self._stream_updates_in_thread(initial_state):
            # chunk = {node_name: state_updates}
            for node_name, state_updates in chunk.items():
                # Update tracked state
                final_state.update(state_updates)
                
                # Map node completions to user-friendly events
                if node_name == "generate_queries":
                    queries = state_updates.get("search_queries", [])
                    yield {
                        "event": "queries_generated",
                        "timestamp": datetime.now().isoformat(),
                        "queries": sanitize_for_json(queries)
                    }
                
                elif node_name == "web_research":
                    results = state_updates.get("search_results", [])
                    yield {
                        "event": "sources_found",
                        "timestamp": datetime.now().isoformat(),
                        "total_sources": sum(len(r.get("results", [])) for r in results)
                    }
                
                elif node_name == "synthesize_answer":
                    answer = state_updates.get("final_answer", "")
                    
                    # Save markdown report
                    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                    filename = f"research_report_{timestamp}.md"
                    filepath = os.path.join(RAG_UPLOADS_DIRECTORY, filename)
                    
                    # Ensure uploads directory exists
                    os.makedirs(RAG_UPLOADS_DIRECTORY, exist_ok=True)
                    
                    # Write markdown file
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(answer)
                    
                    yield {
                        "event": "report_ready",
                        "timestamp": datetime.now().isoformat(),
                        "report_path": filename
                    }
                
                elif node_name == "generate_prediction_inputs":
                    scenarios = state_updates.get("prediction_inputs", [])
                    yield {
                        "event": "scenarios_generated",
                        "timestamp": datetime.now().isoformat(),
                        "scenarios": sanitize_for_json(scenarios)
                    }
                
                elif node_name == "run_predictions":
                    predictions = state_updates.get("prediction_results", [])
                    yield {
                        "event": "predictions_complete",
                        "timestamp": datetime.now().isoformat(),
                        "predictions": sanitize_for_json(predictions)
                    }
                
                elif node_name == "analyze_predictions":
                    analysis = state_updates.get("prediction_analysis", "")
                    
                    # Send analysis start event
                    yield {
                        "event": "analysis_start",
                        "timestamp": datetime.now().isoformat()
                    }
                    
                    # Stream analysis line by line to preserve markdown formatting
                    lines = analysis.split('\n')
                    
                    for i, line in enumerate(lines):
                        # Send line with newline (except for last line)
                        content = line + '\n' if i < len(lines) - 1 else line
                        yield {
                            "event": "analysis_streaming",
                            "timestamp": datetime.now().isoformat(),
                            "content": content,
                            "progress": (i + 1) / len(lines)
                        }
                        # Small delay for streaming effect
                        await asyncio.sleep(0.05)  # 50ms delay per line
                    
                    # Final complete event
                    yield {
                        "event": "analysis_complete",
                        "timestamp": datetime.now().isoformat()
                    }
