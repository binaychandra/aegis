import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { useChartTheme } from '../../theme/chartTheme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface PredictionChartProps {
  data: any; // Prediction data with monthly_predictions array
  scenarioName: string;
  compact?: boolean;
}

export const PredictionChart: React.FC<PredictionChartProps> = ({ data }) => {
  const [selectedColumn, setSelectedColumn] = useState('TOTAL_MARKET');
  const ct = useChartTheme();

  // Validate data
  if (!data?.monthly_predictions || !Array.isArray(data.monthly_predictions)) {
    return (
      <div className="flex items-center justify-center h-full text-danger">
        Invalid data format. No monthly predictions available.
      </div>
    );
  }

  const monthlyData = data.monthly_predictions;

  // Get month labels
  const months = monthlyData.map((m: any) => {
    const date = new Date(m.year_month + '-01');
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  });

  // Get values based on selected column
  const getValues = () => {
    if (selectedColumn === 'TOTAL_MARKET') {
      return monthlyData.map((m: any) => m.monthly_predicted_sell_in || 0);
    }
    return monthlyData.map((m: any) => m[selectedColumn] || 0);
  };

  const values = getValues();

  // Calculate total
  const totalSum = values.reduce((sum: number, val: number) => sum + val, 0);

  // Format large numbers
  const formatTotal = (value: number) => {
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
    return value.toFixed(1);
  };

  const chartData = {
    labels: months,
    datasets: [{
      label: selectedColumn.replace('_', ' '),
      data: values,
      backgroundColor: ct.primary,
      borderColor: ct.primary,
      borderWidth: 1,
      borderRadius: 4,
      barThickness: 'flex' as const,
      maxBarThickness: 40
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: ct.tooltipBg,
        titleColor: ct.text,
        bodyColor: ct.text,
        borderColor: ct.tooltipBorder,
        borderWidth: 1,
        padding: 12,
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context: any) => {
            return `${formatTotal(context.parsed.y)} kg`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: Math.max(...values) * 1.25,
        border: {
          display: false
        },
        grid: {
          color: ct.grid
        },
        ticks: {
          color: ct.axis,
          font: {
            weight: 'bold' as const
          },
          callback: (value: any) => formatTotal(value)
        }
      },
      x: {
        border: {
          display: true,
          color: ct.grid
        },
        grid: {
          display: false
        },
        ticks: {
          color: ct.axis,
          font: {
            weight: 'bold' as const
          },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8
        }
      }
    }
  };

  return (
    <div className="h-full relative">
      <div className="absolute top-0 right-0 z-10">
        <div className="inline-flex items-center gap-3">
          <select
            value={selectedColumn}
            onChange={(e) => setSelectedColumn(e.target.value)}
            className="input px-4 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
          >
            <option value="TOTAL_MARKET" className="text-ink bg-surface">TOTAL_MARKET</option>
            <option value="ASDA" className="text-ink bg-surface">ASDA</option>
            <option value="MORRISONS" className="text-ink bg-surface">MORRISONS</option>
            <option value="SAINSBURYS" className="text-ink bg-surface">SAINSBURYS</option>
            <option value="TESCO" className="text-ink bg-surface">TESCO</option>
          </select>
          <div className="flex items-center gap-2 bg-gold-glow px-4 py-2 rounded-xl">
            <span className="text-xs font-bold text-[#2B1A12]">Sum:</span>
            <span className="text-sm font-bold text-[#2B1A12]">
              {formatTotal(totalSum)}
            </span>
            <span className="text-xs font-bold text-ink bg-surface px-2 py-0.5 rounded">kg</span>
          </div>
        </div>
      </div>
      <div className="h-full pt-2">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};
