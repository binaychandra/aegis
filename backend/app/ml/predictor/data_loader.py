"""
Data Loader Module
Handles loading historical data from SQLite database
"""

import os
import pandas as pd
from typing import Optional

from app.ml.utils import get_database_engine


class DataLoader:
    """Load historical demand forecasting data from SQLite."""
    
    def __init__(self):
        """Initialize data loader."""
        self.engine = None
        self._historical_data = None
        self._cached_category = None
    
    def load_historical_data(self, category: Optional[str] = None, use_cache: bool = True) -> pd.DataFrame:
        """
        Load historical data from SQLite database.
        
        Parameters:
        -----------
        category : str, optional
            Filter by specific category (EUBI, EUGC, EUCO, EUCH)
            If None, loads all categories
        use_cache : bool
            If True, cache data in memory for faster subsequent loads
        
        Returns:
        --------
        pd.DataFrame with historical data
        """
        if use_cache and self._historical_data is not None and self._cached_category == category:
            return self._historical_data.copy()

        if self.engine is None:
            self.engine = get_database_engine()

        # Filter before materializing rows to bound per-forecast memory.
        query = "SELECT * FROM demand_forecasting_final"
        params = {}
        if category:
            query += " WHERE category_mdlz = :category"
            params["category"] = category
        df = pd.read_sql_query(query, self.engine, params=params)

        # Convert date columns from TEXT to datetime (SQLite stores as TEXT)
        date_columns = ['week_date', 'created_at', 'updated_at']
        for col in date_columns:
            if col in df.columns:
                try:
                    df[col] = pd.to_datetime(df[col])
                except Exception as e:
                    print(f"Warning: Could not convert {col} to datetime: {e}")
        
        if use_cache:
            self._cached_category = category
            self._historical_data = df
        return df

    def get_product_history(self, basecode: str, category: str) -> pd.DataFrame:
        """
        Get historical data for a specific product.
        
        Parameters:
        -----------
        basecode : str
            Product basecode
        category : str
            Product category
        
        Returns:
        --------
        pd.DataFrame with product history
        """
        df = self.load_historical_data(category=category)
        return df[df['basecode'] == basecode].copy()
    
    def close(self):
        """Close database connection."""
        if self.engine:
            self.engine.dispose()
            self.engine = None
