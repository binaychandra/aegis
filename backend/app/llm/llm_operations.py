from typing import List, Dict, Any

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from openai import OpenAI

from app.core.config import (
    OPENROUTER_API_KEY,
    OPENROUTER_BASE_URL,
    OPENROUTER_EMBEDDING_MODEL,
    OPENROUTER_MODEL,
)

_client = None


def get_openrouter_client() -> "OpenAI":
    """Get or create the shared OpenRouter client."""
    global _client
    if _client is None:
        if not OPENROUTER_API_KEY:
            raise ValueError("Set OPENROUTER_API_KEY in the environment or backend/.env")
        from openai import OpenAI
        _client = OpenAI(
            base_url=OPENROUTER_BASE_URL,
            api_key=OPENROUTER_API_KEY,
        )
    return _client


def get_llm_response(prompt: str, system_message: str = "You are a helpful assistant.", temperature: float = 0.7) -> str:
    """
    Get response from OpenRouter LLM.
    
    Args:
        prompt: User prompt/question
        system_message: System message to set context
        temperature: Response randomness (0-1)
        
    Returns:
        LLM response text
    """
    client = get_openrouter_client()

    response = client.chat.completions.create(
        messages=[
            {
                "role": "system",
                "content": system_message,
            },
            {
                "role": "user",
                "content": prompt,
            }
        ],
        max_completion_tokens=4096,
        temperature=temperature,
        top_p=1.0,
        model=OPENROUTER_MODEL
    )

    return response.choices[0].message.content

def get_llm_response_stream(prompt: str, system_message: str = "You are a helpful assistant.", temperature: float = 0.7):
    """
    Get streaming response from OpenRouter LLM.
    
    Args:
        prompt: User prompt/question
        system_message: System message to set context
        temperature: Response randomness (0-1)
        
    Yields:
        Response chunks as they arrive
    """
    client = get_openrouter_client()

    response = client.chat.completions.create(
        messages=[
            {
                "role": "system",
                "content": system_message,
            },
            {
                "role": "user",
                "content": prompt,
            }
        ],
        max_completion_tokens=4096,
        temperature=temperature,
        top_p=1.0,
        model=OPENROUTER_MODEL,
        stream=True
    )

    for chunk in response:
        if chunk.choices and chunk.choices[0].delta.content:
            yield chunk.choices[0].delta.content

def get_embeddings(texts: List[str]) -> List[List[float]]:
    """
    Get embeddings for texts using OpenRouter.
    
    Args:
        texts: List of texts to embed
        
    Returns:
        List of embedding vectors
    """
    client = get_openrouter_client()
    
    response = client.embeddings.create(
        input=texts,
        model=OPENROUTER_EMBEDDING_MODEL,
        encoding_format="float",
    )
    
    return [item.embedding for item in response.data]

def rag_answer(question: str, context_chunks: List[Dict[str, Any]], prompt_template: str) -> Dict[str, Any]:
    """
    Generate answer using RAG context and LLM.
    
    Args:
        question: User question
        context_chunks: Retrieved context chunks from vector DB
        prompt_template: Prompt template with {context} and {question} placeholders
        
    Returns:
        Dictionary with answer and metadata
    """
    # Format context from chunks
    context = "\n\n".join([
        f"[Source: {chunk.get('source', 'unknown')}]\n{chunk['text']}"
        for chunk in context_chunks
    ])
    
    # Format prompt
    formatted_prompt = prompt_template.format(
        context=context,
        question=question
    )
    
    # Get LLM response
    answer = get_llm_response(
        prompt=formatted_prompt,
        system_message="You are a helpful AI assistant that answers questions based on provided context.",
        temperature=0.7
    )
    
    return {
        "question": question,
        "answer": answer,
        "sources": [chunk.get('source', 'unknown') for chunk in context_chunks],
        "num_sources": len(context_chunks)
    }
