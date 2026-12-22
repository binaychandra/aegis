"""
Example usage of the SQL Agent for natural language database queries.
"""
from app.agents.sql_agent import SQLAgent, query_database


def main():
    """Demonstrate SQL Agent usage."""
    
    # Method 1: Quick query using convenience function
    print("=" * 60)
    print("Method 1: Quick Query")
    print("=" * 60)
    
    question1 = "What are the top 5 products by price?"
    answer1 = query_database(question1)
    print(f"\nQuestion: {question1}")
    print(f"Answer: {answer1}\n")
    
    
    # Method 2: Using SQLAgent class for more control
    print("=" * 60)
    print("Method 2: Using SQLAgent Class")
    print("=" * 60)
    
    # Initialize the agent (uses default SQLite database)
    agent = SQLAgent(
        top_k=10  # Limit results to 10
    )
    
    # Get available tables
    print("\nAvailable tables:")
    tables = agent.get_available_tables()
    for table in tables:
        print(f"  - {table}")
    
    # Execute natural language queries
    questions = [
        "How many products are there in total?",
        "Which month had the maximum sellout?",
        "Show me the latest 5 NPD predictions"
    ]
    
    for question in questions:
        print(f"\n{'='*60}")
        print(f"Question: {question}")
        print(f"{'='*60}")
        answer = agent.query(question)
        print(f"Answer: {answer}\n")
    
    
    # Method 3: Execute raw SQL query
    print("=" * 60)
    print("Method 3: Raw SQL Query")
    print("=" * 60)
    
    raw_query = "SELECT COUNT(*) as total_products FROM master_product"
    result = agent.execute_raw_query(raw_query)
    print(f"\nQuery: {raw_query}")
    print(f"Result: {result}\n")


if __name__ == "__main__":
    main()
