"""Prediction API endpoints."""
from fastapi import APIRouter

from app.schemas import PredictRequest, SingleProductRequest
from app.db.npd import save_npd_complete_data

router = APIRouter(prefix="/api", tags=["prediction"])


def process_prediction_logic(products: list, created_by: str = "User") -> list:
    """
    Core prediction logic that can be called directly or via API.
    
    Args:
        products: List of product dictionaries
        created_by: User identifier ('User' or 'Agent')
    
    Returns:
        List of prediction results with npd_id
    """
    from app.ml.predictor import predict_demand

    results = []
    
    # Map category to prediction category code
    category_map = {
        'CHOCOLATE': 'EUCH',
        'BISCUIT': 'EUBI',
        'CHEESE': 'EUCO',
        'GUM_AND_CANDY': 'EUGC'
    }
    
    for product in products:
        try:
            pred_category = category_map.get(product.get('category', ''), 'EUCH')
            
            # Prepare input data for prediction
            input_data = {
                'product_name': product.get('productName', ''),
                'category': product.get('category', ''),
                'country': product.get('country', ''),
                'product_range': product.get('productRange', ''),
                'segment': product.get('segment', ''),
                'flavour': product.get('flavor', ''),
                'choco': product.get('chocolateType', ''),
                'salty': product.get('saltContent', ''),
                'week_date': product.get('launchDate', ''),
                'weight_per_unit_mdlz': product.get('weightPerUnit', 0),
                'list_price_per_unit_mdlz': product.get('listPricePerUnit', 0),
                'pack_group': product.get('packGroup', ''),
                'supersegment': product.get('superSegment', ''),
                'base_number_in_multipack': product.get('baseNumberInMultipack', ''),
                'level_of_sugar': product.get('levelOfSugar', '')
            }
            
            # Get prediction
            pred_result = predict_demand(
                category=pred_category,
                input_data=input_data,
                forecast_type='monthly'
            )
            
            # Save to database
            npd_id = None
            try:
                npd_id = save_npd_complete_data(
                    product_id=product.get('id', ''),
                    created_by=created_by,
                    product_data=product,
                    prediction_result=pred_result
                )
                if npd_id:
                    print(f"✅ Saved NPD: {npd_id}")
            except Exception as db_error:
                print(f"⚠️ DB save error: {db_error}")
            
            results.append({
                'product_name': product.get('productName', 'Unknown'),
                'product_id': product.get('id', ''),
                'prediction': pred_result,
                'npd_id': npd_id,
                'success': True
            })
            
        except Exception as e:
            print(f"❌ Error processing {product.get('id', '')}: {e}")
            results.append({
                'product_id': product.get('id', ''),
                'success': False,
                'error': str(e)
            })
    
    return results


@router.post("/predict/single")
def predict_single_product(request: SingleProductRequest):
    """
    Test endpoint for predicting a single product.
    Use this in Swagger UI to test predictions.
    """
    from app.ml.predictor import predict_demand

    try:
        # Map category to prediction category code
        category_map = {
            'CHOCOLATE': 'EUCH',
            'BISCUIT': 'EUBI',
            'CHEESE': 'EUCO',
            'GUM_AND_CANDY': 'EUGC'
        }
        
        pred_category = category_map.get(request.category, 'EUCH')
        
        # Prepare input data for prediction
        input_data = {
            'category': request.category,
            'country': request.country,
            'product_range': request.productRange,
            'segment': request.segment,
            'flavour': request.flavor,
            'choco': request.chocolateType,
            'salty': request.saltContent,
            'week_date': request.launchDate,
            'weight_per_unit_mdlz': request.weightPerUnit,
            'list_price_per_unit_mdlz': request.listPricePerUnit,
            'pack_group': request.packGroup,
            'supersegment': request.superSegment,
            'base_number_in_multipack': request.baseNumberInMultipack,
            'level_of_sugar': request.levelOfSugar
        }
        
        # Get prediction
        pred_result = predict_demand(
            category=pred_category,
            input_data=input_data,
            forecast_type='monthly'
        )

        
        return {
            "success": True,
            "product_name": request.productName,
            "category": request.category,
            "prediction_category": pred_category,
            "input_data": input_data,
            "prediction": pred_result
        }
    except Exception as e:
        import traceback
        return {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc()
        }


@router.post("/predict")
def post_prediction(request: PredictRequest):
    """
    Process multiple products and return predictions for each.
    Saves data to database if prediction is successful.
    """
    try:
        created_by = request.created_by if hasattr(request, 'created_by') else "User"
        results = process_prediction_logic(request.products, created_by)
        return {"success": True, "results": results}
    except Exception as e:
        import traceback
        return {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc()
        }
