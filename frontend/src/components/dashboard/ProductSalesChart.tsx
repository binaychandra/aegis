import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useChartTheme } from '../../theme/chartTheme';

const data = [
    { date: '1 Jul', currentMonth: 52, lastMonth: 38 },
    { date: '2 Jul', currentMonth: 45, lastMonth: 30 },
    { date: '3 Jul', currentMonth: 58, lastMonth: 42 },
    { date: '4 Jul', currentMonth: 48, lastMonth: 35 },
    { date: '5 Jul', currentMonth: 65, lastMonth: 50 },
    { date: '6 Jul', currentMonth: 60, lastMonth: 45 },
    { date: '7 Jul', currentMonth: 42, lastMonth: 28 },
    { date: '8 Jul', currentMonth: 52, lastMonth: 38 },
    { date: '9 Jul', currentMonth: 48, lastMonth: 32 },
    { date: '10 Jul', currentMonth: 62, lastMonth: 48 },
    { date: '11 Jul', currentMonth: 55, lastMonth: 40 },
    { date: '12 Jul', currentMonth: 68, lastMonth: 52 },
];

const ProductSalesChart: React.FC = () => {
    const ct = useChartTheme();
    return (
        <div className="card card-hover p-6 transition-all duration-300">
            {/* Header with Title and Legend */}
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h2 className="font-display text-lg font-bold text-ink mb-2">Product Sales</h2>
                    <div className="flex items-baseline gap-2">
                        <span className="font-display text-2xl font-bold text-ink">$52,187</span>
                        <span className="text-xs font-semibold text-mint">
                            ↑ 28.5% vs last month
                        </span>
                    </div>
                </div>

                {/* Legend - Top Right */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ct.primary }}></div>
                        <span className="text-xs font-medium text-muted">Current Month</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ct.secondary }}></div>
                        <span className="text-xs font-medium text-muted">Last Month</span>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                    <BarChart data={data} barGap={2}>
                        <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} vertical={false} />
                        <XAxis
                            dataKey="date"
                            axisLine={{ stroke: ct.grid }}
                            tickLine={{ stroke: ct.grid }}
                            tick={{ fill: ct.axis, fontSize: 12 }}
                        />
                        <YAxis
                            axisLine={{ stroke: ct.grid }}
                            tickLine={{ stroke: ct.grid }}
                            tick={{ fill: ct.axis, fontSize: 12 }}
                            tickFormatter={(value) => `$${value}K`}
                        />
                        <Tooltip
                            contentStyle={{
                                background: ct.tooltipBg,
                                border: `1px solid ${ct.tooltipBorder}`,
                                borderRadius: 12,
                                color: ct.text,
                                fontSize: '12px',
                                padding: '12px',
                            }}
                            cursor={{ fill: ct.grid, fillOpacity: 0.4 }}
                            formatter={(value: number) => [`$${value}K`, '']}
                        />
                        <Bar
                            dataKey="lastMonth"
                            fill={ct.secondary}
                            radius={[6, 6, 0, 0]}
                        />
                        <Bar
                            dataKey="currentMonth"
                            fill={ct.primary}
                            radius={[6, 6, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default ProductSalesChart;
