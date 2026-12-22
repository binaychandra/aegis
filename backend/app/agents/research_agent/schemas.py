"""Pydantic schemas for Research Agent."""

from typing import List, Optional
from pydantic import BaseModel, Field


class SearchQueries(BaseModel):
    """Search queries to research a topic."""
    queries: List[str] = Field(description="2-3 diverse search queries")
    rationale: str = Field(description="Why these queries cover the topic")


class ProductInput(BaseModel):
    """Product configuration for prediction."""
    market: str = Field(description="UnitedKingdom or Ireland")
    category: str = Field(description="BISCUIT, CHOCOLATE, GUM_AND_CANDY, or CHEESE")
    basecode: str = Field(description="Product code (e.g., RES_CHOCOLATE_001)")
    weekDate: str = Field(description="Week date YYYY-MM-DD")
    
    # Explicit attribute fields (required by Azure OpenAI)
    product_range: str = Field(description="Product range from config")
    choco: str = Field(description="DARK, MILK, or WHITE")
    flavour: str = Field(description="Flavour from config")
    salty: str = Field(description="YES or NO")
    base_number_in_multipack: str = Field(description="Pack size from config")
    
    # Optional attributes
    level_of_sugar: Optional[str] = Field(default="", description="Sugar level")
    pack_group: Optional[str] = Field(default="", description="Pack group")
    segment: Optional[str] = Field(default="", description="Segment")
    supersegment: Optional[str] = Field(default="", description="Supersegment")
    
    rationale: str = Field(description="Why this configuration was chosen")


class PredictionInputs(BaseModel):
    """Three product configurations for prediction."""
    products: List[ProductInput] = Field(
        min_length=3,
        max_length=3,
        description="Exactly 3 product configurations"
    )
    strategy: str = Field(description="Overall strategy for the 3 products")


# API Request/Response schemas
class ResearchRequest(BaseModel):
    """Request schema for research endpoint."""
    question: str = Field(description="Research question to investigate")
    created_by: str = Field(default="Agent", description="User identifier (must be 'User' or 'Agent')")


class ResearchResponse(BaseModel):
    """Response schema for research endpoint."""
    success: bool
    research_answer: str
    prediction_inputs: List[dict]
    prediction_results: List[dict]
    prediction_analysis: str
    error: Optional[str] = None
