"""
Similarity Engine Module
Product similarity matching and distribution estimation
"""

import pandas as pd
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler
from typing import Dict, List


class SimilarityEngine:
    """Find similar products and estimate metrics based on similarity."""
    
    # Feature sets for different categories
    SIMILARITY_FEATURES = {
        'EUBI': [
            'product_range', 'supersegment', 'base_number_in_multipack',
            'flavour', 'choco', 'salty',
            'weight_per_unit_mdlz', 'list_price_per_unit_mdlz'
        ],
        'EUGC': [
            'level_of_sugar', 'pack_group', 'product_range', 'segment',
            'supersegment', 'base_number_in_multipack', 'flavour',
            'choco', 'salty', 'weight_per_unit_mdlz', 'list_price_per_unit_mdlz'
        ],
        'EUCO': [
            'product_range', 'supersegment', 'base_number_in_multipack',
            'flavour', 'choco', 'salty',
            'weight_per_unit_mdlz', 'list_price_per_unit_mdlz'
        ],
        'EUCH': [
            'product_range', 'supersegment', 'base_number_in_multipack',
            'flavour', 'choco', 'salty',
            'weight_per_unit_mdlz', 'list_price_per_unit_mdlz'
        ]
    }
    
    DISTRIBUTION_FEATURES = [
        'distribution', 'stores_in_universe', 'impacted_stores',
        'distribution_lead_one', 'distribution_lead_two', 'distribution_lead_three',
        'stores_in_universe_lead_one', 'stores_in_universe_lead_two', 'stores_in_universe_lead_three',
        'impacted_stores_lead_one', 'impacted_stores_lead_two', 'impacted_stores_lead_three'
    ]
    
    def __init__(self, category: str):
        """
        Initialize similarity engine for a category.
        
        Parameters:
        -----------
        category : str
            Product category
        """
        self.category = category
        self.similarity_features = self.SIMILARITY_FEATURES.get(category, self.SIMILARITY_FEATURES['EUBI'])
    
    def find_similar_products(self, product_profile: Dict, historical_data: pd.DataFrame, 
                             top_n: int = 5) -> pd.DataFrame:
        """
        Find similar products based on product attributes.
        
        Parameters:
        -----------
        product_profile : dict
            Dictionary with product attributes
        historical_data : pd.DataFrame
            Historical data to search for similar products
        top_n : int
            Number of similar products to return
        
        Returns:
        --------
        pd.DataFrame with similar products and their similarity scores
        """
        # Filter available features
        available_features = [f for f in self.similarity_features if f in historical_data.columns]
        
        if not available_features:
            raise ValueError(f"No similarity features available in historical data")
        
        # Get unique products from historical data
        product_data = historical_data.groupby('basecode')[available_features].first().reset_index()
        
        # Create input row
        input_row = {feat: product_profile.get(feat, None) for feat in available_features}
        input_df = pd.DataFrame([input_row])
        
        # Combine input with historical products
        combined = pd.concat([input_df, product_data[available_features]], ignore_index=True)
        
        # Encode categorical features - check for both 'object' and 'string' dtypes
        cat_features = [f for f in available_features if combined[f].dtype == 'object' or pd.api.types.is_string_dtype(combined[f])]
        for col in cat_features:
            combined[col] = combined[col].fillna('UNKNOWN').astype(str)
            combined[col] = pd.Categorical(combined[col]).codes
        
        # Fill numerical missing values - coerce to numeric first to handle any stray strings
        num_features = [f for f in available_features if f not in cat_features]
        for col in num_features:
            combined[col] = pd.to_numeric(combined[col], errors='coerce')
            combined[col] = combined[col].fillna(combined[col].median())
        
        # Standardize features
        scaler = StandardScaler()
        scaled_features = scaler.fit_transform(combined[available_features])
        
        # Calculate cosine similarity
        input_vector = scaled_features[0:1]
        historical_vectors = scaled_features[1:]
        
        similarities = cosine_similarity(input_vector, historical_vectors)[0]
        
        # Create results DataFrame
        results = product_data.copy()
        results['similarity_score'] = similarities
        results = results.sort_values('similarity_score', ascending=False).head(top_n)
        
        return results
    
    def estimate_distribution_metrics(self, similar_products: pd.DataFrame, 
                                     historical_data: pd.DataFrame) -> Dict[str, float]:
        """
        Estimate distribution metrics based on similar products.
        
        Parameters:
        -----------
        similar_products : pd.DataFrame
            DataFrame with similar products and similarity scores
        historical_data : pd.DataFrame
            Historical data containing distribution metrics
        
        Returns:
        --------
        dict with estimated distribution metrics
        """
        # Get distribution data for similar products
        similar_basecodes = similar_products['basecode'].tolist()
        similar_scores = similar_products['similarity_score'].tolist()
        
        # Filter historical data for similar products
        similar_dist_data = historical_data[historical_data['basecode'].isin(similar_basecodes)]
        
        # Calculate weighted average based on similarity scores
        estimates = {}
        
        for feat in self.DISTRIBUTION_FEATURES:
            if feat in similar_dist_data.columns:
                # Coerce to numeric and group by basecode to get median values
                similar_dist_data[feat] = pd.to_numeric(similar_dist_data[feat], errors='coerce')
                product_medians = similar_dist_data.groupby('basecode')[feat].median()
                
                # Calculate weighted average using similarity scores
                weighted_values = []
                weights = []
                
                for basecode, score in zip(similar_basecodes, similar_scores):
                    if basecode in product_medians.index and not pd.isna(product_medians[basecode]):
                        weighted_values.append(product_medians[basecode] * score)
                        weights.append(score)
                
                if weights:
                    estimates[feat] = sum(weighted_values) / sum(weights)
                else:
                    estimates[feat] = 0.0
            else:
                estimates[feat] = 0.0
        
        return estimates
