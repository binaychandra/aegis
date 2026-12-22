"""
Prompt templates for LLM operations.
"""

RAG_ANSWER_PROMPT = """You are a helpful AI assistant. Use the following context to answer the user's question accurately and concisely.

Context:
{context}

Question: {question}

Instructions:
- Answer based primarily on the provided context
- If the context doesn't contain enough information, say so clearly
- Be concise but complete
- Cite specific parts of the context when relevant
- **Format your response using markdown for better readability:**
  - Use **bold** for emphasis
  - Use ## for headings, ### for subheadings
  - Use bullet points (-) for lists
  - Use numbered lists (1., 2., 3.) when appropriate
  - Use `code` for technical terms
  - Use > for important notes or quotes

Answer:"""

GENERAL_CHAT_PROMPT = """You are a helpful AI assistant. Answer the user's question clearly and concisely.

Question: {question}

Answer:"""

SUMMARIZE_PROMPT = """Summarize the following text concisely, highlighting the key points:

Text:
{text}

Summary:"""
