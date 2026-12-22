"""Pydantic models for API requests and responses."""
from pydantic import BaseModel, Field
from typing import Optional


class PredictRequest(BaseModel):
    products: list
    created_by: Optional[str] = "User"


class SingleProductRequest(BaseModel):
    category: str
    country: str = "United Kingdom"
    productName: str = "Test Product"
    productRange: str = ""
    segment: str = ""
    flavor: str = ""
    chocolateType: str = ""
    saltContent: str = ""
    launchDate: str = ""
    weightPerUnit: float = 0.0
    listPricePerUnit: float = 0.0
    packGroup: str = ""
    superSegment: str = ""
    baseNumberInMultipack: str = ""
    levelOfSugar: str = ""


class UploadResponse(BaseModel):
    success: bool
    message: str
    chunks_count: int
    total_documents: int
    stats: dict
    file_path: Optional[str] = None
    filename: Optional[str] = None
    collection: str
    indexed_at: Optional[str] = None
    description: Optional[str] = None


class URLUploadRequest(BaseModel):
    url: str
    collection: Optional[str] = "documents"
    description: Optional[str] = None


class QueryRequest(BaseModel):
    query: str
    max_results: Optional[int] = 5
    collection: Optional[str] = "documents"


class QueryResponse(BaseModel):
    query: str
    results: list
    total_results: int
    collection: str


class LLMQueryRequest(BaseModel):
    question: str
    collection: Optional[str] = "documents"
    max_context_chunks: Optional[int] = 7
    use_rag: Optional[bool] = True


class LLMQueryResponse(BaseModel):
    success: bool
    question: str
    answer: str
    sources: Optional[list] = []
    num_sources: Optional[int] = 3
    used_rag: bool
    collection: Optional[str] = None
