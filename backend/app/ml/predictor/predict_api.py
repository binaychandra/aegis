"""
Unified Prediction API
Main interface for demand forecasting across all categories
"""

import pandas as pd
from typing import Dict, Tuple, Optional, Literal
from .base import BasePredictor
from .data_loader import DataLoader
from .similarity import SimilarityEngine
from .forecast import ForecastGenerator
import numpy as np


class DemandForecaster:
    """
    Unified demand forecasting interface for all product categories.
    Handles prediction for EUBI, EUGC, EUCO, and EUCH categories.
    """
    
    def __init__(self, category: str, model_path: Optional[str] = None):
        """
        Initialize forecaster for a specific category.
        
        Parameters:
        -----------
        category : str
            Product category (EUBI, EUGC, EUCO, EUCH)
        model_path : str, optional
            Path to model files
        """
        self.category = category
        
        # Initialize components
        self.predictor = BasePredictor(category, model_path=model_path)
        self.data_loader = DataLoader()
        self.similarity_engine = SimilarityEngine(category)
        self.forecast_generator = ForecastGenerator(
            self.predictor, self.data_loader, self.similarity_engine
        )
    
    def get_model_info(self) -> Dict:
        """Get information about the loaded model."""
        return self.predictor.get_model_info()
    
    def predict_single(self, input_data: Dict, use_similarity: bool = True) -> Dict:
        """
        Make a single prediction.
        
        Parameters:
        -----------
        input_data : dict
            Input features
        use_similarity : bool
            If True, estimate missing metrics from similar products
        
        Returns:
        --------
        dict with prediction result
        """
        data_copy = input_data.copy()
        
        # Estimate metrics from similar products if requested
        if use_similarity:
            historical_data = self.data_loader.load_historical_data(category=self.category)
            similar_products = self.similarity_engine.find_similar_products(
                data_copy, historical_data, top_n=5
            )
            dist_estimates = self.similarity_engine.estimate_distribution_metrics(
                similar_products, historical_data
            )
            
            for key, value in dist_estimates.items():
                if key not in data_copy or pd.isna(data_copy.get(key)):
                    data_copy[key] = value
        
        # Prepare features and predict
        X = self.predictor.prepare_features(data_copy, fill_defaults=True)
        prediction = self.predictor.predict(X)[0]
        
        return {
            'basecode': input_data.get('basecode', 'UNKNOWN'),
            'category': self.category,
            'predicted_sell_in': float(prediction),
            'input_data': input_data
        }
    
    def predict_weekly(self, input_data: Dict, use_similarity: bool = True, 
                       num_weeks: int = 52) -> Tuple[pd.DataFrame, Optional[pd.DataFrame]]:
        """
        Generate weekly forecast.
        
        Parameters:
        -----------
        input_data : dict
            Input product and context data (must include 'weekDate')
        use_similarity : bool
            If True, estimate missing metrics from similar products
        num_weeks : int
            Number of weeks to forecast
        
        Returns:
        --------
        tuple: (weekly_predictions_df, similar_products_df)
        """
        return self.forecast_generator.predict_weekly(
            input_data, use_similarity=use_similarity, num_weeks=num_weeks
        )
    
    def predict_monthly(self, input_data: Dict, use_similarity: bool = True, 
                        num_weeks: int = 52) -> Tuple[pd.DataFrame, pd.DataFrame, Optional[pd.DataFrame]]:
        """
        Generate monthly forecast (aggregated from weekly).
        
        Parameters:
        -----------
        input_data : dict
            Input product and context data (must include 'weekDate')
        use_similarity : bool
            If True, estimate missing metrics from similar products
        num_weeks : int
            Number of weeks to forecast before aggregation
        
        Returns:
        --------
        tuple: (monthly_df, weekly_df, similar_products_df)
        """
        return self.forecast_generator.predict_monthly(
            input_data, use_similarity=use_similarity, num_weeks=num_weeks
        )
    
    def close(self):
        """Close database connections."""
        self.data_loader.close()


def _similarity_records(products: Optional[pd.DataFrame]) -> Optional[list]:
    """Represent missing product attributes as JSON null instead of NaN."""
    if products is None:
        return None
    return products.astype(object).where(products.notna(), None).to_dict("records")


def predict_demand(
    category: str,
    input_data: Dict,
    forecast_type: Literal['single', 'weekly', 'monthly'] = 'monthly',
    use_similarity: bool = True,
    num_weeks: int = 52,
    model_path: Optional[str] = None
) -> Dict:
    """
    Unified prediction function for all categories and forecast types.
    
    Parameters:
    -----------
    category : str
        Product category (EUBI, EUGC, EUCO, EUCH)
    input_data : dict
        Input product and context data
    forecast_type : str
        Type of forecast: 'single', 'weekly', or 'monthly'
    use_similarity : bool
        If True, estimate missing metrics from similar products
    num_weeks : int
        Number of weeks for weekly/monthly forecasts
    model_path : str, optional
        Path to model files
    
    Returns:
    --------
    dict with prediction results and metadata
    """
    forecaster = DemandForecaster(category, model_path=model_path)
    
    try:
        if forecast_type == 'single':
            result = forecaster.predict_single(input_data, use_similarity=use_similarity)
            return {
                'forecast_type': 'single',
                'category': category,
                'prediction': result,
                'model_info': forecaster.get_model_info()
            }
        
        elif forecast_type == 'weekly':
            weekly_df, similar_products = forecaster.predict_weekly(
                input_data, use_similarity=use_similarity, num_weeks=num_weeks
            )
            return {
                'forecast_type': 'weekly',
                'category': category,
                'weekly_predictions': weekly_df.to_dict('records') if weekly_df is not None else [],
                'similar_products': _similarity_records(similar_products),
                'summary': {
                    'total_predicted': float(weekly_df['predicted_sell_in'].sum()),
                    'avg_weekly': float(weekly_df['predicted_sell_in'].mean()),
                    'num_weeks': len(weekly_df)
                },
                'model_info': forecaster.get_model_info()
            }
        
        elif forecast_type == 'monthly':
            monthly_df, weekly_df, similar_products = forecaster.predict_monthly(
                input_data, use_similarity=use_similarity, num_weeks=num_weeks
            )

            # Add retailer distribution columns to monthly_df
            if monthly_df is not None and not monthly_df.empty:
                
                # Generate random percentages (0-25%) for each retailer
                retailers = ['ASDA', 'MORRISONS', 'SAINSBURYS', 'TESCO']
                for retailer in retailers:
                    random_pct = np.random.uniform(0, 0.25, size=len(monthly_df))
                    monthly_df[retailer] = monthly_df['monthly_predicted_sell_in'] * random_pct
                
                # Calculate Others as remainder
                monthly_df['Others'] = (
                    monthly_df['monthly_predicted_sell_in'] - 
                    monthly_df[retailers].sum(axis=1)
                )

            return {
                'forecast_type': 'monthly',
                'category': category,
                'monthly_predictions': monthly_df.to_dict('records') if monthly_df is not None else [],
                # 'weekly_predictions': weekly_df.to_dict('records') if weekly_df is not None else [],
                'similar_products': _similarity_records(similar_products),
                'summary': {
                    'total_predicted': float(weekly_df['predicted_sell_in'].sum()),
                    'avg_weekly': float(weekly_df['predicted_sell_in'].mean()),
                    'avg_monthly': float(monthly_df['monthly_predicted_sell_in'].mean()),
                    'num_months': len(monthly_df)
                },
                'model_info': forecaster.get_model_info()
            }
        
        else:
            raise ValueError(f"Invalid forecast_type: {forecast_type}. Must be 'single', 'weekly', or 'monthly'")
    
    finally:
        forecaster.close()
