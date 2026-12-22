import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

const data = [
    { month: 'Jan', launched: 4, revenue: 120, successRate: 85 },
    { month: 'Feb', launched: 3, revenue: 98, successRate: 82 },
    { month: 'Mar', launched: 6, revenue: 186, successRate: 88 },
    { month: 'Apr', launched: 5, revenue: 165, successRate: 90 },
    { month: 'May', launched: 7, revenue: 224, successRate: 92 },
    { month: 'Jun', launched: 8, revenue: 268, successRate: 94 },
];

const NPDPerformanceChart: React.FC = () => {
    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm h-full flex flex-col">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="text-blue-600" size={20} />
                        <h3 className="text-lg font-bold text-slate-800">NPD Performance</h3>
                    </div>
                    <p className="text-sm text-slate-500">Track product launches, revenue, and success metrics</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                        6M
                    </button>
                    <button className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 rounded-lg transition-colors">
                        1Y
                    </button>
                    <button className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 rounded-lg transition-colors">
                        All
                    </button>
                </div>
            </div>

            <div className="flex-1" style={{ minHeight: '280px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorLaunched" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis
                            dataKey="month"
                            stroke="#94a3b8"
                            style={{ fontSize: '12px', fontWeight: '500' }}
                            tickLine={false}
                        />
                        <YAxis
                            stroke="#94a3b8"
                            style={{ fontSize: '12px', fontWeight: '500' }}
                            tickLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                borderRadius: '12px',
                                border: 'none',
                                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                fontSize: '13px'
                            }}
                            labelStyle={{ fontWeight: 'bold', marginBottom: '8px' }}
                        />
                        <Legend
                            wrapperStyle={{
                                fontSize: '13px',
                                fontWeight: '600',
                                paddingTop: '16px'
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="launched"
                            stroke="#3b82f6"
                            strokeWidth={2.5}
                            fill="url(#colorLaunched)"
                            name="Products Launched"
                        />
                        <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#10b981"
                            strokeWidth={2.5}
                            fill="url(#colorRevenue)"
                            name="Revenue ($K)"
                        />
                        <Area
                            type="monotone"
                            dataKey="successRate"
                            stroke="#8b5cf6"
                            strokeWidth={2.5}
                            fill="url(#colorSuccess)"
                            name="Success Rate (%)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default NPDPerformanceChart;
