import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { useChartTheme } from '../../theme/chartTheme';

ChartJS.register(ArcElement, Tooltip, Legend);

interface RetailerDoughnutProps {
  data: any; // Prediction data with monthly_predictions array
  scenarioName?: string;
}

export const RetailerDoughnut: React.FC<RetailerDoughnutProps> = ({ data }) => {
  const ct = useChartTheme();

  // Validate data
  if (!data?.monthly_predictions || !Array.isArray(data.monthly_predictions)) {
    return (
      <div className="flex items-center justify-center h-full text-danger">
        No data available
      </div>
    );
  }

  // Calculate sums for each retailer from monthly_predictions
  const retailerSums = {
    ASDA: 0,
    MORRISONS: 0,
    TESCO: 0,
    SAINSBURYS: 0,
    Others: 0
  };

  data.monthly_predictions.forEach((month: any) => {
    retailerSums.ASDA += month.ASDA || 0;
    retailerSums.MORRISONS += month.MORRISONS || 0;
    retailerSums.TESCO += month.TESCO || 0;
    retailerSums.SAINSBURYS += month.SAINSBURYS || 0;
    retailerSums.Others += month.Others || 0;
  });

  // Calculate total
  const totalSum = Object.values(retailerSums).reduce((sum, val) => sum + val, 0);

  // Calculate percentages
  const percentages = {
    ASDA: (retailerSums.ASDA / totalSum) * 100,
    MORRISONS: (retailerSums.MORRISONS / totalSum) * 100,
    TESCO: (retailerSums.TESCO / totalSum) * 100,
    SAINSBURYS: (retailerSums.SAINSBURYS / totalSum) * 100,
    Others: (retailerSums.Others / totalSum) * 100
  };

  const chartData = {
    labels: ['ASDA', 'MORRISONS', 'TESCO', 'SAINSBURYS', 'Others'],
    datasets: [
      {
        data: [
          percentages.ASDA,
          percentages.MORRISONS,
          percentages.TESCO,
          percentages.SAINSBURYS,
          percentages.Others
        ],
        // One distinct colour per retailer, drawn from the theme series
        backgroundColor: [
            ct.series[0],  // ASDA
            ct.series[1],  // MORRISONS
            ct.series[3],  // TESCO
            ct.series[4],  // SAINSBURYS
            ct.series[2]   // OTHERS
        ],
        
        borderColor: ct.tooltipBg,
        borderWidth: 2
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      // Add datalabels plugin for showing percentages on the chart
      datalabels: {
        display: true,
        color: ct.text,
        font: {
          weight: 'bold' as const,
          size: 20
        },
        formatter: (value: number) => `${value.toFixed(1)}%`,
        anchor: 'end',
        align: 'top',
        offset: 5
      },
      legend: {
        position: 'bottom' as const,
        align: 'start' as const,
        padding: 20,
        labels: {
          usePointStyle: true, // This makes the color indicators circular
          pointStyle: 'circle',
          boxWidth: 6, // Smaller circle size
          boxHeight: 6, // Smaller circle size
          padding: 15, // Space between items
          color: ct.text,
          font: {
            size: 11,
            weight: 'normal' as const
          },
          generateLabels: (chart: any) => {
            const datasets = chart.data.datasets;
            return chart.data.labels.map((label: string, index: number) => ({
              text: `${label}: ${datasets[0].data[index].toFixed(1)}%`, // Only show the label without percentage
              fillStyle: datasets[0].backgroundColor[index],
              hidden: false,
              lineCap: 'round',
              lineDash: [],
              lineDashOffset: 0,
              lineJoin: 'round',
              lineWidth: 0,
              strokeStyle: 'transparent',
              pointStyle: 'circle',
              datasetIndex: 0,
              align: 'center',
              index: index
            }));
          }
        }
      },
      tooltip: {
        backgroundColor: ct.tooltipBg,
        titleColor: ct.text,
        bodyColor: ct.text,
        borderColor: ct.tooltipBorder,
        borderWidth: 1,
        padding: 10,
        cornerRadius: 4,
        displayColors: false,
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.raw || 0;
            return `${label}: ${value.toFixed(1)}%`;
          }
        }
      }
    },
    // Improve overall chart layout
    layout: {
      padding: {
        top: 20,    // Add space for percentage labels
        bottom: 10,
        left: 10,
        right: 10
      }
    }
  };

  return (
    <div className="h-full flex items-center justify-center">
      <Doughnut data={chartData} options={options} />
    </div>
  );
};