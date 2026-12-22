"""
Command-Line Interface for Demand Forecasting
Simple script to run predictions from the command line
"""

import argparse
import json
import sys
from pathlib import Path
from datetime import datetime

from app.ml.predictor.predict_api import predict_demand


def load_input_data(input_source: str) -> dict:
    """
    Load input data from JSON file or string.
    
    Parameters:
    -----------
    input_source : str
        Path to JSON file or JSON string
    
    Returns:
    --------
    dict with input data
    """
    # Check if it's a file path
    if Path(input_source).exists():
        with open(input_source, 'r') as f:
            return json.load(f)
    
    # Try to parse as JSON string
    try:
        return json.loads(input_source)
    except json.JSONDecodeError:
        raise ValueError(
            f"Input '{input_source}' is not a valid JSON file or JSON string"
        )


def save_results(results: dict, output_path: str, format: str = 'json'):
    """
    Save prediction results to file.
    
    Parameters:
    -----------
    results : dict
        Prediction results
    output_path : str
        Output file path
    format : str
        Output format ('json' or 'csv')
    """
    output_file = Path(output_path)
    output_file.parent.mkdir(parents=True, exist_ok=True)
    
    if format == 'json':
        with open(output_file, 'w') as f:
            # Convert DataFrames to dict for JSON serialization
            serializable_results = {}
            for key, value in results.items():
                if hasattr(value, 'to_dict'):  # DataFrame
                    serializable_results[key] = value.to_dict('records')
                else:
                    serializable_results[key] = value
            
            json.dump(serializable_results, f, indent=2, default=str)
        
        print(f"Results saved to {output_file}")
    
    elif format == 'csv':
        # Save DataFrames to CSV
        forecast_type = results.get('forecast_type', 'unknown')
        
        if forecast_type == 'single':
            # Single prediction - save as single-row CSV
            import pandas as pd
            df = pd.DataFrame([results['prediction']])
            df.to_csv(output_file, index=False)
            print(f"Results saved to {output_file}")
        
        elif forecast_type == 'weekly':
            # Save weekly predictions
            weekly_df = results['weekly_predictions']
            weekly_df.to_csv(output_file, index=False)
            print(f"Weekly predictions saved to {output_file}")
        
        elif forecast_type == 'monthly':
            # Save monthly and weekly predictions
            monthly_df = results['monthly_predictions']
            weekly_df = results['weekly_predictions']
            
            # Save monthly
            monthly_file = output_file.with_name(output_file.stem + '_monthly.csv')
            monthly_df.to_csv(monthly_file, index=False)
            print(f"Monthly predictions saved to {monthly_file}")
            
            # Save weekly
            weekly_file = output_file.with_name(output_file.stem + '_weekly.csv')
            weekly_df.to_csv(weekly_file, index=False)
            print(f"Weekly predictions saved to {weekly_file}")


def main():
    """Main CLI function."""
    parser = argparse.ArgumentParser(
        description='Aegis Demand Forecasting - Generate demand predictions',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Single prediction
  python run_prediction.py --category EUBI --input '{"basecode":"12345","weekDate":"2024-01-01"}' --type single
  
  # Weekly forecast from JSON file
  python run_prediction.py --category EUGC --input input_data.json --type weekly --weeks 26
  
  # Monthly forecast with CSV output
  python run_prediction.py --category EUCO --input input.json --type monthly --output results.csv --format csv
  
  # Disable similarity-based estimation
  python run_prediction.py --category EUCH --input input.json --type monthly --no-similarity
        """
    )
    
    # Required arguments
    parser.add_argument(
        '--category', '-c',
        required=True,
        choices=['EUBI', 'EUGC', 'EUCO', 'EUCH'],
        help='Product category'
    )
    
    parser.add_argument(
        '--input', '-i',
        required=True,
        help='Input data (JSON file path or JSON string)'
    )
    
    # Optional arguments
    parser.add_argument(
        '--type', '-t',
        choices=['single', 'weekly', 'monthly'],
        default='monthly',
        help='Forecast type (default: monthly)'
    )
    
    parser.add_argument(
        '--weeks', '-w',
        type=int,
        default=52,
        help='Number of weeks to forecast (default: 52)'
    )
    
    parser.add_argument(
        '--output', '-o',
        help='Output file path (if not provided, prints to console)'
    )
    
    parser.add_argument(
        '--format', '-f',
        choices=['json', 'csv'],
        default='json',
        help='Output format (default: json)'
    )
    
    parser.add_argument(
        '--no-similarity',
        action='store_true',
        help='Disable similarity-based estimation for missing metrics'
    )
    
    parser.add_argument(
        '--model-path',
        help='Path to model files (optional, defaults to backend/app/ml/artifacts/)'
    )
    
    parser.add_argument(
        '--verbose', '-v',
        action='store_true',
        help='Verbose output'
    )
    
    args = parser.parse_args()
    
    # Load input data
    try:
        input_data = load_input_data(args.input)
        if args.verbose:
            print(f"Loaded input data: {json.dumps(input_data, indent=2)}")
    except Exception as e:
        print(f"Error loading input data: {e}", file=sys.stderr)
        sys.exit(1)
    
    # Run prediction
    try:
        if args.verbose:
            print(f"\nRunning {args.type} forecast for {args.category}...")
        
        results = predict_demand(
            category=args.category,
            input_data=input_data,
            forecast_type=args.type,
            use_similarity=not args.no_similarity,
            num_weeks=args.weeks,
            model_path=args.model_path
        )
        
        if args.verbose:
            print(f"Prediction completed successfully!")
            if 'summary' in results:
                print(f"\nSummary:")
                for key, value in results['summary'].items():
                    print(f"  {key}: {value}")
        
        # Save or print results
        if args.output:
            save_results(results, args.output, format=args.format)
        else:
            # Print to console
            if args.format == 'json':
                # Convert DataFrames to dict for JSON serialization
                serializable_results = {}
                for key, value in results.items():
                    if hasattr(value, 'to_dict'):  # DataFrame
                        serializable_results[key] = value.to_dict('records')
                    else:
                        serializable_results[key] = value
                
                print(json.dumps(serializable_results, indent=2, default=str))
            else:
                # CSV to console
                print("\nResults:")
                if args.type == 'single':
                    print(json.dumps(results['prediction'], indent=2))
                elif args.type == 'weekly':
                    print(results['weekly_predictions'].to_csv(index=False))
                elif args.type == 'monthly':
                    print("Monthly Predictions:")
                    print(results['monthly_predictions'].to_csv(index=False))
    
    except Exception as e:
        print(f"Error during prediction: {e}", file=sys.stderr)
        if args.verbose:
            import traceback
            traceback.print_exc()
        sys.exit(1)


if __name__ == '__main__':
    main()
