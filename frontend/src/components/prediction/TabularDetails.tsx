import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip } from 'chart.js';
import { useChartTheme } from '../../theme/chartTheme';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

interface SimilarBaseCode {
  basecode: string;
  product_range?: string;
  supersegment?: string;
  base_number_in_multipack?: string;
  flavour?: string;
  choco?: string;
  salty?: string;
  weight_per_unit_mdlz?: number;
  list_price_per_unit_mdlz?: number;
  similarity_score?: number;
  monthly_sellin_history?: number[];
}

interface DashboardTableProps {
  data: SimilarBaseCode[];
  scenarioName?: string;
}

const MiniLineChart: React.FC<{ data: number[] }> = ({ data }) => {
  const ct = useChartTheme();

  if (!data || data.length === 0) {
    return <div className="h-6 w-20 bg-surface-2 rounded"></div>;
  }

  const chartData = {
    labels: data.map((_, i) => `M${i + 1}`),
    datasets: [{
      data: data,
      borderColor: ct.primary,
      backgroundColor: `${ct.primary}1A`,
      borderWidth: 1.5,
      pointRadius: 0,
      tension: 0.4,
      fill: true
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        backgroundColor: ct.tooltipBg,
        titleColor: ct.text,
        bodyColor: ct.text,
        borderColor: ct.tooltipBorder,
        borderWidth: 1,
        padding: 6,
        titleFont: { size: 10 },
        bodyFont: { size: 9 },
        callbacks: {
          label: (context: any) => `${context.parsed.y.toFixed(0)} kg`
        }
      }
    },
    scales: {
      x: { display: false },
      y: { display: false }
    }
  };

  return (
    <div className="h-8 w-24">
      <Line data={chartData} options={options} />
    </div>
  );
};

export const DashboardTable: React.FC<DashboardTableProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted">
        No similar basecodes found
      </div>
    );
  }

  return (
    <div className="w-full bg-surface rounded-xl p-5 shadow-card border border-line">
      <div className="overflow-x-auto">
        <table className="min-w-full mb-4">
          <thead className="bg-surface-2">
            <tr className="border-b border-line">
              <th className="px-4 py-3 text-left text-sm font-semibold text-muted uppercase tracking-wide">
                Base Code
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-muted uppercase tracking-wide">
                Product Range
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-muted uppercase tracking-wide">
                Flavour
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-muted uppercase tracking-wide">
                Similarity
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-muted uppercase tracking-wide">
                Weight
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-muted uppercase tracking-wide">
                List Price
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-muted uppercase tracking-wide">
                Trend
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.map((item, index) => {
              const similarity = (Math.abs(item.similarity_score || 0) * 100).toFixed(1);

              return (
                <tr key={index} className="transition-colors hover:bg-gold/10">
                  <td className="px-4 py-3 text-sm font-semibold text-ink">
                    {item.basecode}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted">
                    {item.product_range || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted">
                    {item.flavour || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="chip bg-gold/15 text-caramel">
                      {similarity}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-medium text-ink">
                    {item.weight_per_unit_mdlz?.toFixed(2) || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-medium text-ink">
                    £{item.list_price_per_unit_mdlz?.toFixed(2) || 'N/A'}
                  </td>
                  <td className="px-4 py-3 flex justify-center">
                    <MiniLineChart data={item.monthly_sellin_history || []} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DashboardTable;