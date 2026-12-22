# Aegis ML Service - Test Prediction Script
"""
Test the modular prediction system with sample data.
"""

from app.ml.predictor.predict_api import predict_demand
import json


def test_eubi_prediction():
    """Test EUBI category prediction."""
    print("=" * 60)
    print("Testing EUBI Category Prediction")
    print("=" * 60)
    
    # Sample input data
    input_data = {
        "baseCode": "TEST001",
        "weekDate": "2024-01-08",
        "month": 1,
        "quarter": 1,
        "week": 1,
        "country": "France",
        "segment": "Premium",
        "brandName": "TestBrand",
        "subCategory": "TestSubCat",
        "priceIndex": 1.2,
        "listPrice": 50.0,
        "isPromo": 0,
        "isNielsen": 1,
        "nielsen_flag": 1,
        "npd_flag": 0,
        "npd_days_diff": 365,
        "nielsen_value": 1000.0
    }
    
    print("\nInput Data:")
    print(json.dumps(input_data, indent=2))
    
    # Test single prediction
    print("\n--- Single Prediction ---")
    result = predict_demand(
        category='EUBI',
        input_data=input_data,
        forecast_type='single',
        use_similarity=True
    )
    print(f"Predicted Sell-In: {result['prediction']['predicted_sell_in']:.2f}")
    print(f"Model: {result['model_info']['category']}")
    
    # Test weekly prediction
    print("\n--- Weekly Prediction (4 weeks) ---")
    result = predict_demand(
        category='EUBI',
        input_data=input_data,
        forecast_type='weekly',
        use_similarity=True,
        num_weeks=4
    )
    print(f"Total Predicted (4 weeks): {result['summary']['total_predicted']:.2f}")
    print(f"Average Weekly: {result['summary']['avg_weekly']:.2f}")
    print("\nWeekly Breakdown:")
    weeks = result['weekly_predictions']
    assert len(weeks) == 4
    for row in weeks:
        print(f"  Week {row['week_number']}: {row['predicted_sell_in']:.2f}")
    
    # Test monthly prediction
    print("\n--- Monthly Prediction (8 weeks = ~2 months) ---")
    result = predict_demand(
        category='EUBI',
        input_data=input_data,
        forecast_type='monthly',
        use_similarity=True,
        num_weeks=8
    )
    print(f"Total Predicted: {result['summary']['total_predicted']:.2f}")
    print(f"Average Monthly: {result['summary']['avg_monthly']:.2f}")
    print(f"Number of Months: {result['summary']['num_months']}")
    print("\nMonthly Breakdown:")
    json.dumps(result, allow_nan=False, default=str)
    months = result['monthly_predictions']
    assert len(months) == result['summary']['num_months'] > 0
    for row in months:
        print(f"  {row['year_month']}: {row['monthly_predicted_sell_in']:.2f} ({row['weeks_in_month']} weeks)")


def test_all_categories():
    """Test all categories with minimal input."""
    print("\n" + "=" * 60)
    print("Testing All Categories (Single Prediction)")
    print("=" * 60)
    
    categories = ['EUBI', 'EUGC', 'EUCO', 'EUCH']
    
    minimal_input = {
        "basecode": "TEST002",
        "weekDate": "2024-01-08",
        "country": "Germany",
        "brandName": "TestBrand"
    }
    
    for category in categories:
        print(f"\n--- {category} ---")
        result = predict_demand(
            category=category,
            input_data=minimal_input,
            forecast_type='single',
            use_similarity=True
        )
        pred_value = result['prediction']['predicted_sell_in']
        print(f"✓ Predicted Sell-In: {pred_value:.2f}")


if __name__ == '__main__':
    print("Aegis ML Service - Prediction System Test\n")
    
    # Test EUBI in detail
    test_eubi_prediction()
    
    # Test all categories
    test_all_categories()
    
    print("\n" + "=" * 60)
    print("Testing Complete!")
    print("=" * 60)
