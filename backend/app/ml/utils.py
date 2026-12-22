from sqlalchemy import create_engine
import pandas as pd
import os

from app.core.paths import DB_PATH


# Create database connection
def get_database_engine():
    """
    Create and return a SQLAlchemy engine for SQLite connection.
    """
    connection_string = f"sqlite:///{DB_PATH}"
    engine = create_engine(connection_string, echo=False)
    return engine

