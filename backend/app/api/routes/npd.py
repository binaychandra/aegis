"""NPD (New Product Development) API endpoints."""
from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.db.npd import get_npd_data_by_id, get_all_npd_products, delete_npd_by_ids

router = APIRouter(prefix="/api/npd", tags=["npd"])


class DeleteNPDRequest(BaseModel):
    npd_ids: List[str]


@router.get("/{npd_id}")
def get_npd_by_id(npd_id: str):
    """
    Retrieve NPD data by NPD ID.
    Returns input, predictions, and similarity data.
    """
    try:
        npd_data = get_npd_data_by_id(npd_id)
        
        if not npd_data:
            raise HTTPException(status_code=404, detail=f"NPD data not found for ID: {npd_id}")
        
        return {
            "success": True,
            "data": npd_data
        }
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        return {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc()
        }


@router.get("/products/all")
def get_all_products():
    """
    Retrieve all NPD products with summary information.
    """
    try:
        products = get_all_npd_products()
        
        return {
            "success": True,
            "products": products,
            "count": len(products)
        }
    except Exception as e:
        import traceback
        return {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc()
        }


@router.post("/products/delete")
def delete_products(request: DeleteNPDRequest):
    """
    Delete NPD products and their associated predictions and similarity data.
    """
    try:
        if not request.npd_ids:
            raise HTTPException(status_code=400, detail="No NPD IDs provided")
        
        deleted_count = delete_npd_by_ids(request.npd_ids)
        
        return {
            "success": True,
            "deleted_count": deleted_count
        }
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        return {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc()
        }
