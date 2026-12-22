"""
Aegis ML Prediction Module
Unified prediction system for all product categories (EUBI, EUGC, EUCO, EUCH)
"""

from .base import BasePredictor
from .data_loader import DataLoader
from .similarity import SimilarityEngine
from .forecast import ForecastGenerator
from .predict_api import DemandForecaster, predict_demand

__all__ = [
    'BasePredictor',
    'DataLoader',
    'SimilarityEngine',
    'ForecastGenerator',
    'DemandForecaster',
    'predict_demand'
]
