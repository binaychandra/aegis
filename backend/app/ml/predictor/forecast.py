"""
Forecast Generator Module
Generate weekly and monthly demand forecasts
"""

import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, Tuple, Optional


class ForecastGenerator:
    """Generate demand forecasts for different time horizons."""
    
    def __init__(self, predictor, data_loader, similarity_engine):
        """
        Initialize forecast generator.
        
        Parameters:
        -----------
        predictor : BasePredictor
            Trained model predictor
        data_loader : DataLoader
            Data loader instance
        similarity_engine : SimilarityEngine
            Similarity engine instance
        """
        self.predictor = predictor
        self.data_loader = data_loader
        self.similarity_engine = similarity_engine
    
    def generate_weekly_features(self, input_data: Dict, num_weeks: int = 52) -> pd.DataFrame:
        """
        Generate feature matrix for multiple weeks.
        
        Parameters:
        -----------
        input_data : dict
            Base input data with product attributes
        num_weeks : int
            Number of weeks to generate (default: 52)
        
        Returns:
        --------
        pd.DataFrame with features for each week
        """
        # Parse start date
        week_date_key = 'weekDate' if 'weekDate' in input_data else 'week_date'
        start_date_value = input_data.get(week_date_key)
        
        if not start_date_value:
            raise ValueError("weekDate or week_date must be provided in input_data")
        
        start_date = pd.to_datetime(start_date_value)
        
        # Generate weekly dates
        weekly_dates = pd.date_range(start=start_date, periods=num_weeks, freq='W-MON')
        
        # Create weekly data
        weekly_data = []
        for idx, week_date in enumerate(weekly_dates):
            row = input_data.copy()
            row['weekDate'] = week_date
            row['week_date'] = week_date
            row['month'] = week_date.month
            row['quarter'] = week_date.quarter
            row['week'] = week_date.isocalendar().week
            
            # Update NPD features if present
            if 'npd_days_diff' in row:
                base_npd_diff = input_data.get('npd_days_diff', 0)
                days_diff = (week_date - start_date).days + base_npd_diff
                row['npd_days_diff'] = days_diff
                row['npd_flag'] = 1 if days_diff <= 90 else 0
            
            weekly_data.append(row)
        
        return pd.DataFrame(weekly_data)
    
    def predict_weekly(self, input_data: Dict, use_similarity: bool = True, 
                       num_weeks: int = 52) -> pd.DataFrame:
        """
        Generate weekly demand forecast.
        
        Parameters:
        -----------
        input_data : dict
            Input product and context data
        use_similarity : bool
            If True, estimate missing distribution metrics from similar products
        num_weeks : int
            Number of weeks to forecast
        
        Returns:
        --------
        pd.DataFrame with weekly predictions
        """
        data_copy = input_data.copy()
        similar_products = None
        
        # Estimate distribution metrics from similar products if requested
        if use_similarity:
            # Load historical data
            historical_data = self.data_loader.load_historical_data(
                category=self.predictor.category
            )
            
            # Find similar products
            similar_products = self.similarity_engine.find_similar_products(
                data_copy, historical_data, top_n=5
            )

            # Add monthly sell-in history for each similar product
            if similar_products is not None and not similar_products.empty:
                monthly_sellin_map = {}
                for basecode in similar_products['basecode'].unique():
                    basecode_data = historical_data[historical_data['basecode'] == basecode]
                    if not basecode_data.empty:
                        # Group by year-month and sum sell-in
                        monthly_agg = basecode_data.groupby(
                            basecode_data['week_date'].dt.to_period('M')
                        )['sell_in'].sum().tolist()
                        monthly_sellin_map[basecode] = monthly_agg
                    else:
                        monthly_sellin_map[basecode] = []
                
                similar_products['monthly_sellin_history'] = similar_products['basecode'].map(monthly_sellin_map)
            
            # Estimate distribution metrics
            dist_estimates = self.similarity_engine.estimate_distribution_metrics(
                similar_products, historical_data
            )
            
            # Add estimates to input data
            for key, value in dist_estimates.items():
                if key not in data_copy or pd.isna(data_copy.get(key)):
                    data_copy[key] = value
        
        # Generate weekly features
        weekly_df = self.generate_weekly_features(data_copy, num_weeks=num_weeks)
        
        # Prepare features for each week
        X_weekly = self.predictor.prepare_features(weekly_df.to_dict('records')[0], fill_defaults=True)
        
        # For multiple weeks, prepare all at once
        all_features = []
        for idx, row_dict in enumerate(weekly_df.to_dict('records')):
            feat_df = self.predictor.prepare_features(row_dict, fill_defaults=True)
            all_features.append(feat_df)
        
        X_weekly = pd.concat(all_features, ignore_index=True)
        
        # Make predictions
        predictions = self.predictor.predict(X_weekly)
        
        # Create results DataFrame
        weekly_dates = pd.to_datetime(weekly_df['week_date'])
        results = pd.DataFrame({
            'week_date': weekly_dates,
            'week_number': range(1, num_weeks + 1),
            'year': [d.year for d in weekly_dates],
            'month': [d.month for d in weekly_dates],
            'quarter': [d.quarter for d in weekly_dates],
            'predicted_sell_in': predictions,
            'basecode': input_data.get('basecode', input_data.get('baseCode', 'UNKNOWN')),
            'category': self.predictor.category
        })
        
        return results, similar_products
    
    def aggregate_to_monthly(self, weekly_results: pd.DataFrame) -> pd.DataFrame:
        """
        Aggregate weekly predictions to monthly level.
        
        Parameters:
        -----------
        weekly_results : pd.DataFrame
            Weekly prediction results
        
        Returns:
        --------
        pd.DataFrame with monthly aggregated predictions
        """
        monthly_results = weekly_results.groupby(['year', 'month', 'basecode', 'category']).agg({
            'predicted_sell_in': 'sum',
            'week_date': ['min', 'max', 'count']
        }).reset_index()
        
        # Flatten column names
        monthly_results.columns = [
            'year', 'month', 'basecode', 'category',
            'monthly_predicted_sell_in', 
            'month_start_date', 'month_end_date', 'weeks_in_month'
        ]
        
        # Add year-month column
        monthly_results['year_month'] = monthly_results.apply(
            lambda row: f"{int(row['year'])}-{int(row['month']):02d}", axis=1
        )
        
        # Reorder columns
        monthly_results = monthly_results[[
            'year_month', 'year', 'month', 'basecode', 'category',
            'monthly_predicted_sell_in', 'weeks_in_month',
            'month_start_date', 'month_end_date'
        ]]
        
        return monthly_results
    
    def predict_monthly(self, input_data: Dict, use_similarity: bool = True, 
                       num_weeks: int = 52) -> Tuple[pd.DataFrame, pd.DataFrame, Optional[pd.DataFrame]]:
        """
        Generate monthly demand forecast (aggregated from weekly).
        
        Parameters:
        -----------
        input_data : dict
            Input product and context data
        use_similarity : bool
            If True, estimate missing distribution metrics from similar products
        num_weeks : int
            Number of weeks to forecast before aggregation
        
        Returns:
        --------
        tuple: (monthly_df, weekly_df, similar_products_df)
        """
        # Generate weekly forecast
        weekly_results, similar_products = self.predict_weekly(
            input_data, use_similarity=use_similarity, num_weeks=num_weeks
        )
        
        # Aggregate to monthly
        monthly_results = self.aggregate_to_monthly(weekly_results)
        
        return monthly_results, weekly_results, similar_products
