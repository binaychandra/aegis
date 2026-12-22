"""
Base Predictor Class
Core functionality shared across all product categories
"""

import os
import pickle
import json
import pandas as pd
import numpy as np
from typing import Dict, Tuple, Optional
import warnings

from app.core.paths import ML_ARTIFACTS_DIR

warnings.filterwarnings('ignore')


class BasePredictor:
    """
    Base class for demand forecasting prediction.
    Handles model loading, encoding, and feature preparation.
    """
    
    SUPPORTED_CATEGORIES = ['EUBI', 'EUGC', 'EUCO', 'EUCH']
    
    def __init__(self, category: str, model_path: Optional[str] = None):
        """
        Initialize predictor for a specific category.
        
        Parameters:
        -----------
        category : str
            Product category (EUBI, EUGC, EUCO, EUCH)
        model_path : str, optional
            Path to model files (defaults to backend/app/ml/artifacts)
        """
        if category not in self.SUPPORTED_CATEGORIES:
            raise ValueError(f"Category must be one of {self.SUPPORTED_CATEGORIES}")
        
        self.category = category
        
        if model_path is None:
            model_path = str(ML_ARTIFACTS_DIR)
        
        self.model_path = model_path
        
        # Model artifacts
        self.rf_model = None
        self.label_encoders = None
        self.features_to_use = None
        self.categorical_features = None
        self.numerical_features = None
        self.metadata = None
        
        # Load model
        self._load_model()
    
    def _load_model(self):
        """Load trained model and associated artifacts."""
        category_lower = self.category.lower()
        
        # Load Random Forest model
        model_file = os.path.join(self.model_path, f'rf_model_{category_lower}.pkl')
        with open(model_file, 'rb') as f:
            self.rf_model = pickle.load(f)
        # A single forecast is a small batch. Avoid a thread per CPU per request.
        self.rf_model.set_params(n_jobs=1, verbose=0)
        
        # Load label encoders
        encoder_file = os.path.join(self.model_path, f'label_encoders_{category_lower}.pkl')
        with open(encoder_file, 'rb') as f:
            self.label_encoders = pickle.load(f)
        
        # Load feature definitions
        features_file = os.path.join(self.model_path, f'features_{category_lower}.json')
        with open(features_file, 'r') as f:
            features_data = json.load(f)
            self.features_to_use = features_data['features']
            self.categorical_features = features_data['categorical_features']
            self.numerical_features = features_data['numerical_features']
        
        # Load metadata
        metadata_file = os.path.join(self.model_path, f'model_metadata_{category_lower}.json')
        with open(metadata_file, 'r') as f:
            self.metadata = json.load(f)
    
    def get_model_info(self) -> Dict:
        """Return model information."""
        return {
            'category': self.category,
            'trained_at': self.metadata['trained_at'],
            'n_features': self.metadata['n_features'],
            'test_r2': self.metadata['metrics']['test']['r2'],
            'test_mape': self.metadata['metrics']['test']['mape']
        }
    
    def encode_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Encode categorical features using trained label encoders.
        
        Parameters:
        -----------
        df : pd.DataFrame
            DataFrame with raw categorical values
        
        Returns:
        --------
        pd.DataFrame with encoded categorical features
        """
        df_encoded = df.copy()
        
        for col in self.categorical_features:
            if col not in df_encoded.columns:
                continue
            
            le = self.label_encoders[col]
            encoded_values = []
            
            for value in df_encoded[col]:
                value_str = str(value) if not pd.isna(value) else 'UNKNOWN'
                
                if value_str in le.classes_:
                    encoded_values.append(le.transform([value_str])[0])
                else:
                    # Unseen category - use default (0)
                    encoded_values.append(0)
            
            df_encoded[col] = encoded_values
        
        return df_encoded
    
    def prepare_features(self, input_data: Dict, fill_defaults: bool = True) -> pd.DataFrame:
        """
        Prepare input features for prediction.
        
        Parameters:
        -----------
        input_data : dict
            Dictionary with input feature values
        fill_defaults : bool
            If True, fill missing features with defaults
        
        Returns:
        --------
        pd.DataFrame ready for prediction
        """
        # Create DataFrame
        df = pd.DataFrame([input_data])
        
        # Fill missing features with defaults if requested
        if fill_defaults:
            for feat in self.features_to_use:
                if feat not in df.columns:
                    if feat in self.categorical_features:
                        df[feat] = 'UNKNOWN'
                    elif feat in ['month', 'quarter', 'week', 'npd_days_diff', 'npd_flag', 
                                  'holidays_no_weekend', 'covid', 'mobility']:
                        df[feat] = 0
                    else:
                        df[feat] = 0.0
        
        # Encode categorical features
        df = self.encode_features(df)
        
        # Fill numerical missing values - coerce to numeric first to handle any stray strings
        for col in self.numerical_features:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0).astype(float)
        
        # Select features in correct order
        df = df[self.features_to_use]
        
        return df
    
    def predict(self, input_df: pd.DataFrame) -> np.ndarray:
        """
        Make prediction using the trained model.
        
        Parameters:
        -----------
        input_df : pd.DataFrame
            Prepared input features
        
        Returns:
        --------
        np.ndarray of predictions
        """
        return self.rf_model.predict(input_df)
