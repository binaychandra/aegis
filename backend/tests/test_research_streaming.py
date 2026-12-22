"""Test script for research agent streaming endpoint."""

import asyncio
import aiohttp
import json


async def test_streaming_endpoint():
    """Test the SSE streaming endpoint."""
    
    url = "http://localhost:8000/api/research/stream"
    
    # Test data
    payload = {
        "question": "What are the latest trends in sustainable chocolate packaging?",
        "created_by": "Agent"
    }
    
    print("=" * 80)
    print("🧪 TESTING RESEARCH STREAMING ENDPOINT")
    print("=" * 80)
    print(f"Question: {payload['question']}")
    print(f"Created by: {payload['created_by']}")
    print("=" * 80)
    print("\n📡 Starting SSE stream...\n")
    
    async with aiohttp.ClientSession() as session:
        async with session.post(url, json=payload) as response:
            if response.status != 200:
                print(f"❌ Error: HTTP {response.status}")
                print(await response.text())
                return
            
            # Read SSE stream
            async for line in response.content:
                line = line.decode('utf-8').strip()
                
                # Skip empty lines
                if not line:
                    continue
                
                # Parse SSE data
                if line.startswith('data: '):
                    data_str = line[6:]  # Remove 'data: ' prefix
                    
                    try:
                        event = json.loads(data_str)
                        event_type = event.get('event', 'unknown')
                        
                        # Pretty print event
                        if event_type == 'queries_generated':
                            queries = event.get('queries', [])
                            print(f"✅ QUERIES GENERATED ({len(queries)} queries)")
                            for i, q in enumerate(queries, 1):
                                print(f"   {i}. {q}")
                        
                        elif event_type == 'sources_found':
                            total = event.get('total_sources', 0)
                            print(f"\n✅ SOURCES FOUND ({total} sources)")
                        
                        elif event_type == 'report_ready':
                            report_path = event.get('report_path', '')
                            print(f"\n✅ REPORT READY")
                            print(f"   📄 File: {report_path}")
                            print(f"   🌐 URL: http://localhost:8000/uploads/{report_path}")
                        
                        elif event_type == 'scenarios_generated':
                            scenarios = event.get('scenarios', [])
                            print(f"\n✅ SCENARIOS GENERATED ({len(scenarios)} scenarios)")
                            for i, s in enumerate(scenarios, 1):
                                product_type = s.get('product_type', 'Unknown')
                                print(f"   {i}. {product_type}")
                        
                        elif event_type == 'predictions_complete':
                            predictions = event.get('predictions', [])
                            print(f"\n✅ PREDICTIONS COMPLETE ({len(predictions)} predictions)")
                            for i, p in enumerate(predictions, 1):
                                print(f"   {i}. {p.get('product_type', 'Unknown')}")
                        
                        elif event_type == 'analysis_complete':
                            analysis = event.get('analysis', '')
                            print(f"\n✅ ANALYSIS COMPLETE")
                            print(f"   Preview: {analysis[:100]}...")
                        
                        elif event_type == 'done':
                            print(f"\n✅ STREAM COMPLETE")
                            break
                        
                        elif event_type == 'error':
                            error = event.get('error', 'Unknown error')
                            print(f"\n❌ ERROR: {error}")
                            break
                        
                        else:
                            print(f"\n📋 {event_type.upper()}: {event}")
                    
                    except json.JSONDecodeError as e:
                        print(f"❌ JSON parse error: {e}")
                        print(f"   Raw data: {data_str}")
    
    print("\n" + "=" * 80)
    print("🧪 TEST COMPLETE")
    print("=" * 80)


if __name__ == "__main__":
    asyncio.run(test_streaming_endpoint())
