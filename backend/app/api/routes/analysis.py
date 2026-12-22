"""Data analysis API endpoints."""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import random
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/analysis", tags=["analysis"])


class ChartDataPoint(BaseModel):
    """Single data point for chart."""
    label: str
    value: float


class ChartDataset(BaseModel):
    """Dataset for chart with label and data points."""
    label: str
    data: List[float]
    borderColor: str
    backgroundColor: str
    tension: float = 0.4


class ChartData(BaseModel):
    """Complete chart data structure suitable for Chart.js and LLM generation."""
    title: str
    description: str
    labels: List[str]  # X-axis labels
    datasets: List[ChartDataset]
    chartType: str = "line"  # line, bar, pie, etc.


@router.get("/chart-data", response_model=ChartData)
async def get_chart_data():
    """
    Get chart data for visualization.
    
    Currently returns dummy data, but structured to be LLM-generated later.
    The LLM will be able to:
    - Analyze data and generate insights
    - Create appropriate labels and datasets
    - Choose optimal chart type
    - Provide contextual title and description
    """
    # Generate dummy monthly data for the last 6 months
    months = []
    base_date = datetime.now()
    for i in range(6, 0, -1):
        date = base_date - timedelta(days=30 * i)
        months.append(date.strftime("%B %Y"))
    
    # Dummy data - Later this will be LLM generated based on actual data analysis
    sales_data = [random.randint(50, 100) for _ in range(6)]
    revenue_data = [random.randint(30, 80) for _ in range(6)]
    growth_data = [random.randint(40, 90) for _ in range(6)]
    
    return ChartData(
        title="Product Performance Analysis",
        description="Monthly trends showing sales, revenue, and growth metrics across product categories",
        labels=months,
        datasets=[
            ChartDataset(
                label="Sales Volume",
                data=sales_data,
                borderColor="rgb(59, 130, 246)",  # Blue
                backgroundColor="rgba(59, 130, 246, 0.6)",
            ),
            ChartDataset(
                label="Revenue (in thousands)",
                data=revenue_data,
                borderColor="rgb(16, 185, 129)",  # Green
                backgroundColor="rgba(16, 185, 129, 0.6)",
            ),
            ChartDataset(
                label="Growth Rate (%)",
                data=growth_data,
                borderColor="rgb(251, 146, 60)",  # Orange
                backgroundColor="rgba(251, 146, 60, 0.6)",
            ),
        ],
        chartType="bar"
    )

@router.get("/chart-data/summary")
async def get_chart_summary():
    """
    Get summary statistics for the chart data.
    This endpoint can be used by LLM to generate insights.
    """
    return {
        "total_sales": random.randint(400, 600),
        "avg_revenue": random.randint(50, 70),
        "growth_trend": "positive",
        "best_month": "November 2024",
        "insights": [
            "Sales volume shows consistent upward trend",
            "Revenue peaked in recent months",
            "Growth rate remains stable above 40%"
        ]
    }
