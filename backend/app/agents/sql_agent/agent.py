"""
SQL Agent for Natural Language Database Queries
Provides a LangGraph-based SQL agent with fine-grained control over query generation and validation.
"""
from typing import Literal, Dict, Any, List, Optional

from langchain_openai import ChatOpenAI
from langchain_community.utilities import SQLDatabase
from langchain_community.agent_toolkits import SQLDatabaseToolkit
from langchain_core.messages import AIMessage
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode
from sqlalchemy import create_engine

import truststore
truststore.inject_into_ssl()

from app.core.config import OPENROUTER_API_KEY, OPENROUTER_BASE_URL, OPENROUTER_MODEL
from app.core.paths import DB_PATH

class SQLAgent:
    """
    SQL Agent for querying databases using natural language.
    Supports SQLite with multi-schema access and query validation.
    """
    
    def __init__(
        self,
        db_uri: str = None,
        top_k: int = 50
    ):
        """
        Initialize the SQL Agent.
        
        Args:
            db_uri: Database connection URI (defaults to app.core.paths.DB_PATH)
            top_k: Maximum number of results to return
        """
        self.top_k = top_k
        
        # Default to the shared SQLite database
        if db_uri is None:
            self.db_uri = f"sqlite:///{DB_PATH}"
        else:
            self.db_uri = db_uri
        
        if not OPENROUTER_API_KEY:
            raise ValueError("Set OPENROUTER_API_KEY in backend/.env")
        self.llm = ChatOpenAI(
            model=OPENROUTER_MODEL,
            api_key=OPENROUTER_API_KEY,
            base_url=OPENROUTER_BASE_URL,
        )

        # Initialize database connection
        self.engine = create_engine(self.db_uri)
        self.db = SQLDatabase(engine=self.engine)
        
        # Initialize toolkit and tools
        self.toolkit = SQLDatabaseToolkit(db=self.db, llm=self.llm)
        self.tools = self.toolkit.get_tools()
        
        # Get specific tools
        self.get_schema_tool = next(tool for tool in self.tools if tool.name == "sql_db_schema")
        self.run_query_tool = next(tool for tool in self.tools if tool.name == "sql_db_query")
        self.list_tables_tool = next(tool for tool in self.tools if tool.name == "sql_db_list_tables")
        
        # Create tool nodes
        self.get_schema_node = ToolNode([self.get_schema_tool], name="get_schema")
        self.run_query_node = ToolNode([self.run_query_tool], name="run_query")
        
        # Build the agent graph
        self.agent = self._build_agent()
        
    def _list_tables(self, state: MessagesState) -> Dict[str, List]:
        """List all available tables in the database."""
        tool_call = {
            "name": "sql_db_list_tables",
            "args": {},
            "id": "abc123",
            "type": "tool_call",
        }
        
        tool_call_message = AIMessage(content="", tool_calls=[tool_call])
        tool_message = self.list_tables_tool.invoke(tool_call)
        response = AIMessage(f"Available tables: {tool_message.content}")
        
        return {"messages": [tool_call_message, tool_message, response]}
    
    def _call_get_schema(self, state: MessagesState) -> Dict[str, List]:
        """Force the model to get schema information."""
        llm_with_tools = self.llm.bind_tools([self.get_schema_tool], tool_choice="any")
        response = llm_with_tools.invoke(state["messages"])
        return {"messages": [response]}
    
    def _generate_query(self, state: MessagesState) -> Dict[str, List]:
        """Generate SQL query based on user question."""
        system_prompt = f"""
You are an agent designed to interact with a SQL database.
Given an input question, create a syntactically correct {self.db.dialect} query to run,
then look at the results of the query and return the answer. Unless the user
specifies a specific number of examples they wish to obtain, always limit your
query to at most {self.top_k} results.

You can order the results by a relevant column to return the most interesting
examples in the database. Never query for all the columns from a specific table,
only ask for the relevant columns given the question.

DO NOT make any DML statements (INSERT, UPDATE, DELETE, DROP etc.) to the database.
"""
        
        system_message = {
            "role": "system",
            "content": system_prompt
        }
        
        llm_with_tools = self.llm.bind_tools([self.run_query_tool])
        response = llm_with_tools.invoke([system_message] + state["messages"])
        
        return {"messages": [response]}
    
    def _check_query(self, state: MessagesState) -> Dict[str, List]:
        """Validate and potentially fix the generated SQL query."""
        check_prompt = f"""
You are a SQL expert with a strong attention to detail.
Double check the {self.db.dialect} query for common mistakes, including:
- Using NOT IN with NULL values
- UNION ALL should have been used
- Using BETWEEN for exclusive ranges
- Data type mismatch in predicates
- Properly quoting identifiers
- Using the correct number of arguments for functions
- Casting to the correct data type
- Using the proper columns for joins

If there are any of the above mistakes, rewrite the query. If there are no mistakes,
just reproduce the original query.

You will call the appropriate tool to execute the query after running this check.
"""
        
        system_message = {
            "role": "system",
            "content": check_prompt,
        }
        
        # Generate an artificial user message to check
        tool_call = state["messages"][-1].tool_calls[0]
        user_message = {"role": "user", "content": tool_call["args"]["query"]}
        llm_with_tools = self.llm.bind_tools([self.run_query_tool], tool_choice="any")
        response = llm_with_tools.invoke([system_message, user_message])
        response.id = state["messages"][-1].id
        
        return {"messages": [response]}
    
    def _should_continue(self, state: MessagesState) -> Literal[END, "check_query"]:
        """Determine whether to continue to query validation or end."""
        messages = state["messages"]
        last_message = messages[-1]
        if not last_message.tool_calls:
            return END
        else:
            return "check_query"
    
    def _build_agent(self) -> StateGraph:
        """Build the LangGraph agent with fine-grained control flow."""
        builder = StateGraph(MessagesState)
        
        # Add nodes
        builder.add_node("list_tables", self._list_tables)
        builder.add_node("call_get_schema", self._call_get_schema)
        builder.add_node("get_schema", self.get_schema_node)
        builder.add_node("generate_query", self._generate_query)
        builder.add_node("check_query", self._check_query)
        builder.add_node("run_query", self.run_query_node)
        
        # Add edges
        builder.add_edge(START, "list_tables")
        builder.add_edge("list_tables", "call_get_schema")
        builder.add_edge("call_get_schema", "get_schema")
        builder.add_edge("get_schema", "generate_query")
        builder.add_conditional_edges(
            "generate_query",
            self._should_continue,
        )
        builder.add_edge("check_query", "run_query")
        builder.add_edge("run_query", "generate_query")
        
        return builder.compile()
    
    def query(self, question: str, stream: bool = False) -> str:
        """
        Query the database using natural language.
        
        Args:
            question: Natural language question
            stream: Whether to stream the response
            
        Returns:
            Answer to the question
        """
        messages = [{"role": "user", "content": question}]
        
        if stream:
            return self._stream_query(messages)
        else:
            return self._execute_query(messages)
    
    def _stream_query(self, messages: List[Dict]) -> str:
        """Execute query with streaming output."""
        result = []
        for step in self.agent.stream({"messages": messages}, stream_mode="values"):
            last_message = step["messages"][-1]
            result.append(str(last_message.content))
        return "\n".join(result)
    
    def _execute_query(self, messages: List[Dict]) -> str:
        """Execute query and return final result."""
        final_state = None
        for step in self.agent.stream({"messages": messages}, stream_mode="values"):
            final_state = step
        
        if final_state and final_state["messages"]:
            last_message = final_state["messages"][-1]
            return str(last_message.content)
        return "No result"
    
    def get_available_tables(self) -> List[str]:
        """Get list of available tables in the database."""
        return self.db.get_usable_table_names()
    
    def execute_raw_query(self, query: str) -> str:
        """
        Execute a raw SQL query directly.
        
        Args:
            query: SQL query string
            
        Returns:
            Query results
        """
        return self.db.run(query)


# Convenience function for quick queries
# Building the agent reflects the DB schema and compiles the graph (~2s), so reuse it
_default_agent: Optional[SQLAgent] = None


def query_database(question: str, db_uri: Optional[str] = None, stream: bool = False) -> str:
    """
    Quick function to query the database with natural language.
    
    Args:
        question: Natural language question
        db_uri: Optional custom database URI
        stream: Whether to stream the response
        
    Returns:
        Answer to the question
        
    Example:
        >>> answer = query_database("What are the top 5 products by price?")
        >>> print(answer)
    """
    if db_uri is not None:
        return SQLAgent(db_uri=db_uri).query(question, stream=stream)
    global _default_agent
    if _default_agent is None:
        _default_agent = SQLAgent()
    return _default_agent.query(question, stream=stream)


if __name__ == "__main__":
    # Example usage
    agent = SQLAgent()
    
    print("Available tables:", agent.get_available_tables())
    print("\n" + "="*50)
    
    # Example query
    question = "What are the top 5 products by price?"
    print(f"\nQuestion: {question}")
    print(f"Answer: {agent.query(question)}")
