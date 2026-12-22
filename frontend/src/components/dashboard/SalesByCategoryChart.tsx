import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const data = [
    { name: 'Living room', value: 26, color: '#8b5cf6' },
    { name: 'Kids', value: 17, color: '#3b82f6' },
    { name: 'Office', value: 13, color: '#ec4899' },
    { name: 'Bedroom', value: 12, color: '#06b6d4' },
    { name: 'Kitchen', value: 9, color: '#10b981' },
    { name: 'Dining room', value: 6, color: '#f43f5e' },
    { name: 'Bathroom', value: 8, color: '#a855f7' },
    { name: 'Decor', value: 5, color: '#f59e0b' },
    { name: 'Lighting', value: 3, color: '#14b8a6' },
    { name: 'Outdoor', value: 2, color: '#84cc16' },
];

const SalesByCategoryChart: React.FC = () => {
    const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
        const RADIAN = Math.PI / 180;
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);

        if (percent < 0.05) return null;

        return (
            <text
                x={x}
                y={y}
                fill="white"
                textAnchor={x > cx ? 'start' : 'end'}
                dominantBaseline="central"
                className="text-xs font-bold"
            >
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-all duration-300">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Sales by product category</h2>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomLabel}
                            outerRadius={100}
                            innerRadius={60}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#1e293b',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '12px',
                                color: '#fff'
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
                {data.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                        <div
                            className="w-3 h-3 rounded-sm shrink-0"
                            style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="text-slate-700 truncate">{item.name} – {item.value}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SalesByCategoryChart;
