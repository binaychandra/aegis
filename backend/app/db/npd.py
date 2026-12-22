"""
NPD Database module for storing and retrieving NPD product data.
Handles SQLite operations for NPD input, predictions, and similarity details.
"""
import sqlite3
from datetime import datetime
import json
from typing import Optional, List, Dict, Any
import os

from app.core.paths import DB_PATH


def generate_npd_id(product_id: str) -> str:
    """
    Generate unique NPD ID using product_id and current timestamp.
    Format: {product_id}_{timestamp}
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    return f"{product_id}_{timestamp}"


def insert_npd_input(
    npd_id: str,
    created_by: str,
    product_data: Dict[str, Any]
) -> Optional[str]:
    """
    Insert NPD input data into npd_input table.
    
    Args:
        npd_id: Unique NPD identifier
        created_by: 'User' or 'Agent'
        product_data: Dictionary containing product input fields
    
    Returns:
        npd_id if successful, None if failed
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        insert_query = """
        INSERT INTO npd_input (
            npd_id, creation_date, created_by, product_name, category, country,
            product_range, segment, flavour, choco, salty, launch_date,
            weight_per_unit_mdlz, list_price_per_unit_mdlz, pack_group,
            supersegment, base_number_in_multipack, level_of_sugar
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        );
        """
        
        # Parse launch_date
        launch_date = None
        if product_data.get('launchDate'):
            try:
                launch_date_obj = datetime.strptime(product_data.get('launchDate'), '%Y-%m-%d').date()
                launch_date = launch_date_obj.strftime('%Y-%m-%d')
            except:
                launch_date = None
        
        cursor.execute(insert_query, (
            npd_id,
            datetime.now().isoformat(),
            created_by,
            product_data.get('productName', ''),
            product_data.get('category', ''),
            product_data.get('country', 'United Kingdom'),
            product_data.get('productRange', ''),
            product_data.get('segment', ''),
            product_data.get('flavor', ''),
            product_data.get('chocolateType', ''),
            product_data.get('saltContent', ''),
            launch_date,
            float(product_data.get('weightPerUnit', 0)),
            float(product_data.get('listPricePerUnit', 0)),
            product_data.get('packGroup', ''),
            product_data.get('superSegment', ''),
            product_data.get('baseNumberInMultipack', ''),
            product_data.get('levelOfSugar', '')
        ))
        
        conn.commit()
        return npd_id
        
    except Exception as e:
        print(f"Error inserting NPD input: {e}")
        if conn:
            conn.rollback()
        return None
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def insert_npd_prediction_output(
    npd_id: str,
    product_name: str,
    category: str,
    launch_date: str,
    monthly_predictions: List[Dict[str, Any]]
) -> bool:
    """
    Insert monthly prediction outputs into npd_prediction_output table.
    
    Args:
        npd_id: NPD identifier from npd_input
        product_name: Product name
        category: Product category
        launch_date: Launch date
        monthly_predictions: List of monthly prediction dictionaries
    
    Returns:
        True if successful, False otherwise
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        insert_query = """
        INSERT INTO npd_prediction_output (
            npd_id, product_name, creation_date, category, year_month, launch_date,
            tesco, sainsburys, asda, morrisons, others, total_prediction
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        );
        """
        
        # Parse launch_date
        launch_date_obj = None
        if launch_date:
            try:
                launch_date_dt = datetime.strptime(launch_date, '%Y-%m-%d').date()
                launch_date_obj = launch_date_dt.strftime('%Y-%m-%d')
            except:
                launch_date_obj = None
        
        creation_date = datetime.now().isoformat()
        
        # Insert each monthly prediction
        for month_data in monthly_predictions:
            year_month = month_data['year_month']
            tesco = float(month_data.get('TESCO', 0))
            sainsburys = float(month_data.get('SAINSBURYS', 0))
            asda = float(month_data.get('ASDA', 0))
            morrisons = float(month_data.get('MORRISONS', 0))
            others = float(month_data.get('Others', 0))
            total = float(month_data.get('monthly_predicted_sell_in', 0))
            
            cursor.execute(insert_query, (
                npd_id,
                product_name,
                creation_date,
                category,
                year_month,
                launch_date_obj,
                tesco,
                sainsburys,
                asda,
                morrisons,
                others,
                total
            ))
        
        conn.commit()
        return True
        
    except Exception as e:
        print(f"Error inserting NPD prediction output: {e}")
        if conn:
            conn.rollback()
        return False
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def insert_npd_similarity_details(
    npd_id: str,
    similar_products: List[Dict[str, Any]]
) -> bool:
    """
    Insert similar product details into npd_similarity_details table.
    
    Args:
        npd_id: NPD identifier from npd_input
        similar_products: List of similar product dictionaries
    
    Returns:
        True if successful, False otherwise
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        insert_query = """
        INSERT INTO npd_similarity_details (
            npd_id, base_number_in_multipack, basecode, choco, flavour,
            list_price_per_unit_mdlz, monthly_sellin_history, product_range,
            salty, similarity_score, supersegment, weight_per_unit_mdlz
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        );
        """
        
        # Insert each similar product
        for product in similar_products:
            # Convert monthly_sellin_history to JSON string
            monthly_history = product.get('monthly_sellin_history', [])
            monthly_history_json = json.dumps(monthly_history) if monthly_history else None
            
            cursor.execute(insert_query, (
                npd_id,
                product.get('base_number_in_multipack', ''),
                product.get('basecode', ''),
                product.get('choco', ''),
                product.get('flavour', ''),
                product.get('list_price_per_unit_mdlz'),
                monthly_history_json,
                product.get('product_range', ''),
                product.get('salty', ''),
                float(product.get('similarity_score', 0)),
                product.get('supersegment', ''),
                product.get('weight_per_unit_mdlz')
            ))
        
        conn.commit()
        return True
        
    except Exception as e:
        print(f"Error inserting NPD similarity details: {e}")
        if conn:
            conn.rollback()
        return False
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def save_npd_complete_data(
    product_id: str,
    created_by: str,
    product_data: Dict[str, Any],
    prediction_result: Dict[str, Any]
) -> Optional[str]:
    """
    Complete workflow to save NPD input, prediction output, and similarity details.
    
    Args:
        product_id: Product identifier from frontend
        created_by: 'User' or 'Agent'
        product_data: Product input data from form
        prediction_result: Prediction result from ML service
    
    Returns:
        npd_id if successful, None if failed
    """
    try:
        # Generate unique NPD ID
        npd_id = generate_npd_id(product_id)
        
        # 1. Insert NPD input
        input_result = insert_npd_input(npd_id, created_by, product_data)
        if not input_result:
            print(f"Failed to insert NPD input for {npd_id}")
            return None
        
        # 2. Insert prediction output
        monthly_predictions = prediction_result.get('monthly_predictions', [])
        if monthly_predictions:
            prediction_success = insert_npd_prediction_output(
                npd_id=npd_id,
                product_name=product_data.get('productName', ''),
                category=product_data.get('category', ''),
                launch_date=product_data.get('launchDate', ''),
                monthly_predictions=monthly_predictions
            )
            if not prediction_success:
                print(f"Warning: Failed to insert prediction output for {npd_id}")
        
        # 3. Insert similarity details
        similar_products = prediction_result.get('similar_products', [])
        if similar_products:
            similarity_success = insert_npd_similarity_details(
                npd_id=npd_id,
                similar_products=similar_products
            )
            if not similarity_success:
                print(f"Warning: Failed to insert similarity details for {npd_id}")
        
        return npd_id
        
    except Exception as e:
        print(f"Error in save_npd_complete_data: {e}")
        raise Exception(f"Error in save_npd_complete_data: {e}")
        #return None


def get_npd_data_by_id(npd_id: str) -> Optional[Dict[str, Any]]:
    """
    Retrieve complete NPD data by npd_id.
    
    Args:
        npd_id: NPD identifier
    
    Returns:
        Dictionary containing input, predictions, and similarity data
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Get input data
        cursor.execute("SELECT * FROM npd_input WHERE npd_id = ?", (npd_id,))
        input_row = cursor.fetchone()
        
        if not input_row:
            return None
        
        # Get column names
        input_columns = [desc[0] for desc in cursor.description]
        input_data = dict(zip(input_columns, input_row))
        
        # Get prediction output
        cursor.execute(
            "SELECT * FROM npd_prediction_output WHERE npd_id = ? ORDER BY year_month",
            (npd_id,)
        )
        prediction_rows = cursor.fetchall()
        prediction_columns = [desc[0] for desc in cursor.description]
        predictions = [dict(zip(prediction_columns, row)) for row in prediction_rows]
        
        # Get similarity details
        cursor.execute(
            "SELECT * FROM npd_similarity_details WHERE npd_id = ?",
            (npd_id,)
        )
        similarity_rows = cursor.fetchall()
        similarity_columns = [desc[0] for desc in cursor.description]
        similarities = []
        
        # Parse JSON strings in monthly_sellin_history
        for row in similarity_rows:
            similarity_dict = dict(zip(similarity_columns, row))
            
            # Parse monthly_sellin_history from JSON string to list
            if similarity_dict.get('monthly_sellin_history'):
                try:
                    similarity_dict['monthly_sellin_history'] = json.loads(similarity_dict['monthly_sellin_history'])
                except (json.JSONDecodeError, TypeError):
                    similarity_dict['monthly_sellin_history'] = []
            else:
                similarity_dict['monthly_sellin_history'] = []
            
            similarities.append(similarity_dict)
        
        return {
            'npd_id': npd_id,
            'input': input_data,
            'predictions': predictions,
            'similarities': similarities
        }
        
    except Exception as e:
        print(f"Error retrieving NPD data: {e}")
        return None
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def get_all_npd_products() -> List[Dict[str, Any]]:
    """
    Retrieve all NPD products with summary information.
    
    Returns:
        List of dictionaries containing NPD product summaries
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Get all NPD inputs
        query = """
        SELECT 
            npd_id,
            product_name,
            category,
            creation_date,
            created_by,
            list_price_per_unit_mdlz,
            launch_date
        FROM npd_input
        ORDER BY creation_date DESC
        """
        
        cursor.execute(query)
        rows = cursor.fetchall()
        columns = [desc[0] for desc in cursor.description]
        
        products = []
        for row in rows:
            product = dict(zip(columns, row))
            
            # Dates are already in ISO format in SQLite (TEXT)
            # No conversion needed
            
            # Get monthly predictions for this NPD
            cursor.execute(
                """
                SELECT year_month, total_prediction 
                FROM npd_prediction_output 
                WHERE npd_id = ? 
                ORDER BY year_month
                """,
                (product['npd_id'],)
            )
            prediction_rows = cursor.fetchall()
            
            # Format as list of {month, value} for chart
            product['monthly_forecasts'] = [
                {'month': row[0], 'value': float(row[1])} 
                for row in prediction_rows
            ]
            
            # Calculate total forecast
            product['total_forecast'] = sum(p['value'] for p in product['monthly_forecasts'])
            
            products.append(product)
        
        return products
        
    except Exception as e:
        print(f"Error retrieving NPD products: {e}")
        return []
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def delete_npd_by_ids(npd_ids: List[str]) -> int:
    """
    Delete NPD records and their related predictions and similarity details.
    
    Args:
        npd_ids: List of NPD identifiers to delete
    
    Returns:
        Number of NPD input records deleted
    """
    conn = None
    cursor = None
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        placeholders = ','.join('?' for _ in npd_ids)
        
        cursor.execute(f"DELETE FROM npd_similarity_details WHERE npd_id IN ({placeholders})", npd_ids)
        cursor.execute(f"DELETE FROM npd_prediction_output WHERE npd_id IN ({placeholders})", npd_ids)
        cursor.execute(f"DELETE FROM npd_input WHERE npd_id IN ({placeholders})", npd_ids)
        deleted_count = cursor.rowcount
        
        conn.commit()
        return deleted_count
        
    except Exception as e:
        print(f"Error deleting NPD records: {e}")
        if conn:
            conn.rollback()
        raise
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
