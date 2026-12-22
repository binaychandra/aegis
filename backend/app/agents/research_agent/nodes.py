"""LangGraph nodes for Research Agent pipeline."""

import json
import random
from datetime import datetime
from typing import List
from langchain_core.messages import HumanMessage, AIMessage, AnyMessage

from .schemas import SearchQueries, PredictionInputs
from .config import (
    ResearchError,
    NUMBER_OF_QUERIES,
    MAX_SEARCH_RESULTS,
    NPD_CONFIG
)

# Import prediction logic directly (no HTTP calls)
from app.api.routes.prediction import process_prediction_logic


def get_current_date() -> str:
    return datetime.now().strftime("%B %d, %Y")


def extract_research_topic(messages: List[AnyMessage]) -> str:
    """Extract research topic from message history."""
    if len(messages) == 1:
        return messages[-1].content
    
    context = ""
    for msg in messages:
        if isinstance(msg, HumanMessage):
            context += f"User: {msg.content}\n"
        elif isinstance(msg, AIMessage):
            context += f"Assistant: {msg.content}\n"
    
    return context.strip()


def generate_queries(state: dict, llm) -> dict:
    """Node 1: Generate targeted search queries from research question."""
    print("\n🔍 Generating search queries...")
    
    topic = extract_research_topic(state['messages'])
    current_date = get_current_date()
    
    prompt = f"""Today is {current_date}. Generate {NUMBER_OF_QUERIES} diverse search queries to research:

{topic}

Create queries that:
1. Cover different aspects of the topic
2. Include recent information relevant to the research date
3. Focus on factual sources

Respond ONLY with valid JSON in this exact format:
{{
    "queries": ["query1", "query2", "query3"],
    "rationale": "explanation of why these queries cover the topic"
}}"""
    
    # Use model_kwargs for Azure OpenAI JSON mode compatibility
    llm_with_json = llm.bind(response_format={"type": "json_object"})
    response = llm_with_json.invoke(prompt)
    
    # Parse JSON response
    result_dict = json.loads(response.content)
    result = SearchQueries(**result_dict)
    
    print(f"✅ Generated {len(result.queries)} queries")
    
    return {**state, 'search_queries': result.queries}


def web_research(state: dict, tavily_client) -> dict:
    """Node 2: Execute web searches using Tavily."""
    print("\n🌐 Performing web research...")
    
    queries = state.get('search_queries', [])
    all_results = []
    
    for i, query in enumerate(queries, 1):
        print(f"   Searching ({i}/{len(queries)})...")
        
        try:
            search_result = tavily_client.search(
                query=query,
                max_results=MAX_SEARCH_RESULTS,
                include_answer=True
            )
            
            all_results.append({
                'query': query,
                'answer': search_result.get('answer', ''),
                'results': search_result.get('results', [])
            })
        except Exception as e:
            print(f"   ⚠️ Error: {e}")
            all_results.append({'query': query, 'answer': '', 'results': [], 'error': str(e)})
    
    total = sum(len(r.get('results', [])) for r in all_results)
    if not total:
        if any("error" in result for result in all_results):
            raise ResearchError("Web search failed. Check the Tavily API key, quota and connection.")
        raise ResearchError("No web sources found. Try a more specific product or market.")
    print(f"✅ Research complete: {total} sources found")
    
    return {**state, 'search_results': all_results}


def synthesize_answer(state: dict, llm) -> dict:
    """Node 3: Create comprehensive research report with citations."""
    print("\n📝 Synthesizing research findings...")
    
    topic = extract_research_topic(state['messages'])
    search_results = state.get('search_results', [])
    
    # Build research context
    research_context = ""
    sources = []
    
    for i, search in enumerate(search_results, 1):
        research_context += f"\n\n=== Query {i}: {search['query']} ===\n"
        if search.get('answer'):
            research_context += f"Summary: {search['answer']}\n\n"
        
        for result in search.get('results', []):
            source_num = len(sources) + 1
            research_context += f"[{source_num}] {result.get('title', 'Untitled')}\n"
            research_context += f"    {result.get('content', '')}\n"
            research_context += f"    {result.get('url', '')}\n\n"
            
            sources.append({
                'number': source_num,
                'title': result.get('title', 'Untitled'),
                'url': result.get('url', '')
            })
    
    # Synthesize
    prompt = f"""Synthesize the following research into a comprehensive report.

Topic: {topic}

Research:
{research_context}

Create a report with:
1. Executive summary
2. Key findings with data
3. Relevant statistics/trends
4. Citations using [number]
5. Actionable insights

Max 1000 words."""
    
    response = llm.invoke(prompt)
    final_answer = response.content
    
    # Add sources
    if sources:
        final_answer += "\n\n---\n## Sources\n\n"
        for s in sources:
            final_answer += f"[{s['number']}] {s['title']}\n    {s['url']}\n\n"
    
    print(f"✅ Synthesis complete ({len(final_answer)} chars)")
    
    return {
        **state,
        'final_answer': final_answer,
        'messages': [AIMessage(content=final_answer)]
    }


def generate_prediction_inputs(state: dict, llm) -> dict:
    """Node 4: Generate 3 product configurations based on research."""
    print("\n🎯 Generating prediction inputs...")
    
    research_answer = state.get('final_answer', '')
    original_question = extract_research_topic(state['messages'])
    
    prompt = f"""Based on research, generate 3 product configurations for demand prediction.

RESEARCH QUESTION:
{original_question}

RESEARCH FINDINGS:
{research_answer[:2000]}...

CONFIG OPTIONS:
{json.dumps(NPD_CONFIG, indent=2)}

Generate 3 DIFFERENT product configurations:
- market: UnitedKingdom or Ireland
- category: BISCUIT, CHOCOLATE, GUM_AND_CANDY, or CHEESE
- basecode: Please come up with unique name based on category and qualitative attributes
- weekDate: {datetime.now().strftime('%Y-%m-%d')}
- product_range, choco, flavour, salty, base_number_in_multipack: from config
- Optional: level_of_sugar, pack_group, segment, supersegment (use "" if N/A)
- rationale: why this aligns with research

ONLY use values from the config. Test different aspects of the research.

IMPORTANT: All field values must be STRINGS (quoted text), not booleans or numbers.
- Use "YES" or "NO" for salty field (not true/false)
- Use "MILK", "DARK", "WHITE", or "NO" for choco field (not false)
- Use empty string "" for optional fields if not applicable

Respond ONLY with valid JSON in this exact format (all fields at top level, no nested attributes):
{{
    "products": [
        {{
            "market": "UnitedKingdom",
            "category": "CHOCOLATE",
            "basecode": "CHOC_LOW_SUGAR_001",
            "weekDate": "2025-12-16",
            "product_range": "CADBURY",
            "choco": "MILK",
            "flavour": "ORIGINAL",
            "salty": "NO",
            "base_number_in_multipack": "4",
            "level_of_sugar": "LOW",
            "pack_group": "MULTIPACK",
            "segment": "SHARING",
            "supersegment": "SHARING",
            "rationale": "explanation of why this product aligns with research"
        }},
        {{
            "market": "Ireland",
            "category": "BISCUIT",
            "basecode": "BISC_PREMIUM_002",
            "weekDate": "2025-12-16",
            "product_range": "MCVITIES",
            "choco": "DARK",
            "flavour": "CHOCOLATE",
            "salty": "NO",
            "base_number_in_multipack": "1",
            "level_of_sugar": "",
            "pack_group": "",
            "segment": "PREMIUM",
            "supersegment": "STANDARD",
            "rationale": "explanation"
        }},
        {{
            "market": "UnitedKingdom",
            "category": "GUM_AND_CANDY",
            "basecode": "GUM_MINT_003",
            "weekDate": "2025-12-16",
            "product_range": "TRIDENT",
            "choco": "NO",
            "flavour": "MINT",
            "salty": "NO",
            "base_number_in_multipack": "1",
            "level_of_sugar": "",
            "pack_group": "",
            "segment": "",
            "supersegment": "",
            "rationale": "explanation"
        }}
    ],
    "strategy": "Overall strategy explaining how these 3 products work together"
}}"""
    
    # Use model_kwargs for Azure OpenAI JSON mode compatibility
    llm_with_json = llm.bind(response_format={"type": "json_object"})
    
    try:
        response = llm_with_json.invoke(prompt)
        result_dict = json.loads(response.content)
        
        # Fix boolean values to strings (LLM sometimes returns booleans instead of "YES"/"NO")
        for product in result_dict.get('products', []):
            # Convert boolean salty to string
            if isinstance(product.get('salty'), bool):
                product['salty'] = "YES" if product['salty'] else "NO"
            # Convert boolean choco to string (for categories like GUM_AND_CANDY)
            if isinstance(product.get('choco'), bool):
                product['choco'] = "NO" if not product['choco'] else ""
            # Ensure all string fields are actually strings
            for key in ['product_range', 'choco', 'flavour', 'salty', 'base_number_in_multipack']:
                if key in product and product[key] is None:
                    product[key] = ""
                elif key in product and not isinstance(product[key], str):
                    product[key] = str(product[key])
        
        prediction_inputs = PredictionInputs(**result_dict)
        
        # Convert to dict format with nested attributes
        products_list = []
        for p in prediction_inputs.products:
            product_dict = {
                'market': p.market,
                'category': p.category,
                'basecode': p.basecode,
                'weekDate': p.weekDate,
                'rationale': p.rationale,
                'attributes': {
                    'product_range': p.product_range,
                    'choco': p.choco,
                    'flavour': p.flavour,
                    'salty': p.salty,
                    'base_number_in_multipack': p.base_number_in_multipack,
                }
            }
            
            # Add optional fields
            if p.level_of_sugar:
                product_dict['attributes']['level_of_sugar'] = p.level_of_sugar
            if p.pack_group:
                product_dict['attributes']['pack_group'] = p.pack_group
            if p.segment:
                product_dict['attributes']['segment'] = p.segment
            if p.supersegment:
                product_dict['attributes']['supersegment'] = p.supersegment
            
            products_list.append(product_dict)
        
        print(f"✅ Generated {len(products_list)} products")
        
        return {**state, 'prediction_inputs': products_list}
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return {**state, 'prediction_inputs': []}


def run_predictions(state: dict) -> dict:
    """Node 5: Execute ML predictions via direct function call."""
    print("\n🔮 Running predictions...")
    
    prediction_inputs = state.get('prediction_inputs', [])
    created_by = state.get('created_by', 'Agent')
    
    if not prediction_inputs:
        print("⚠️ No inputs to process")
        return {**state, 'prediction_results': []}
    
    # Transform research agent products to API format
    api_products = []
    for product in prediction_inputs:
        attrs = product.get('attributes', {})
        
        api_product = {
            'id': product['basecode'],
            'productName': product['basecode'],
            'category': product['category'],
            'country': 'United Kingdom' if product['market'] == 'UnitedKingdom' else 'Ireland',
            'launchDate': product['weekDate'],
            'productRange': attrs.get('product_range', ''),
            'chocolateType': attrs.get('choco', ''),
            'flavor': attrs.get('flavour', ''),
            'saltContent': attrs.get('salty', ''),
            'baseNumberInMultipack': attrs.get('base_number_in_multipack', ''),
            'levelOfSugar': attrs.get('level_of_sugar', ''),
            'packGroup': attrs.get('pack_group', ''),
            'segment': attrs.get('segment', ''),
            'superSegment': attrs.get('supersegment', ''),
            'weightPerUnit': round(random.uniform(0.10, 5.00), 2),
            'listPricePerUnit': round(random.uniform(0.20, 4.50), 2)
        }
        
        api_products.append(api_product)
    
    print(f"   Processing {len(api_products)} products...")
    
    try:
        # Direct function call (no HTTP request)
        api_results = process_prediction_logic(api_products, created_by)
        
        # Transform response back to research agent format
        results = []
        for i, (original_product, api_result) in enumerate(zip(prediction_inputs, api_results), 1):
            if api_result.get('success'):
                print(f"   ✅ {i}/{len(api_products)}: {original_product['basecode']}")
                
                result_data = {
                    'basecode': original_product['basecode'],
                    'category': original_product['category'],
                    'pred_category': api_result.get('prediction', {}).get('category', ''),
                    'market': original_product['market'],
                    'attributes': original_product.get('attributes', {}),
                    'rationale': original_product['rationale'],
                    'created_by': created_by,
                    'prediction': api_result.get('prediction', {}),
                    'npd_id': api_result.get('npd_id'),
                    'success': True
                }
                
                if api_result.get('npd_id'):
                    print(f"      💾 Saved: {api_result['npd_id']}")
            else:
                print(f"   ❌ {i}/{len(api_products)}: {original_product['basecode']} - {api_result.get('error', 'Unknown error')}")
                result_data = {
                    'basecode': original_product['basecode'],
                    'category': original_product['category'],
                    'success': False,
                    'error': api_result.get('error', 'Unknown error')
                }
            
            results.append(result_data)
        
        successful = len([r for r in results if r.get('success')])
        print(f"\n✅ Completed {successful}/{len(results)} predictions")
        
        return {**state, 'prediction_results': results}
    
    except Exception as e:
        error_msg = f"Prediction error: {str(e)}"
        print(f"   ❌ {error_msg}")
        
        results = [{
            'basecode': p['basecode'],
            'category': p['category'],
            'success': False,
            'error': error_msg
        } for p in prediction_inputs]
        
        return {**state, 'prediction_results': results}


def analyze_predictions(state: dict, llm) -> dict:
    """Node 6: Analyze prediction results and generate insights."""
    print("\n📊 Analyzing predictions...")
    
    prediction_results = state.get('prediction_results', [])
    research_answer = state.get('final_answer', '')
    original_question = extract_research_topic(state['messages'])
    
    if not prediction_results:
        return {**state, 'prediction_analysis': "No predictions to analyze."}
    
    successful = [r for r in prediction_results if r.get('success')]
    
    if not successful:
        return {**state, 'prediction_analysis': "All predictions failed."}
    
    # Prepare summary
    predictions_summary = []
    for i, result in enumerate(successful, 1):
        pred_data = result['prediction']
        summary = pred_data.get('summary', {})
        
        predictions_summary.append({
            'scenario': i,
            'basecode': result['basecode'],
            'category': result['category'],
            'market': result['market'],
            'attributes': result['attributes'],
            'rationale': result['rationale'],
            'metrics': summary,
            'forecast_type': pred_data.get('forecast_type', 'unknown')
        })
    
    # Analysis prompt
    prompt = f"""Analyze prediction results for 3 product scenarios.

RESEARCH QUESTION:
{original_question}

RESEARCH FINDINGS:
{research_answer[:1500]}...

PREDICTIONS:
{json.dumps(predictions_summary, indent=2)}

Provide analysis with:
1. Overview of 3 scenarios
2. Key findings (highest demand, patterns, alignment with research)
3. Comparative analysis across scenarios
4. Strategic recommendations (best product, opportunities, risks, next steps)
5. Data-driven insights (metrics, trends, confidence)

Max 800 words."""
    
    try:
        response = llm.invoke(prompt)
        analysis = response.content
        
        print(f"✅ Analysis complete ({len(analysis)} chars)")
        
        return {**state, 'prediction_analysis': analysis}
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return {**state, 'prediction_analysis': f"Analysis failed: {str(e)}"}
