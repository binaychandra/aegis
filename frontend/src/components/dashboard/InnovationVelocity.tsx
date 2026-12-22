import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Timer } from 'lucide-react';

const data = [
    { stage: 'Ideation', products: 12, avgDays: 15, color: '#3b82f6' },
    { stage: 'Concept', products: 8, avgDays: 22, color: '#6366f1' },
    { stage: 'Development', products: 5, avgDays: 45, color: '#8b5cf6' },
    { stage: 'Testing', products: 3, avgDays: 30, color: '#a855f7' },
    { stage: 'Launch', products: 2, avgDays: 12, color: '#10b981' },
];

const InnovationVelocity: React.FC = () => {
    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm h-full flex flex-col">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Timer className="text-blue-600" size={20} />
                        <h3 className="text-lg font-bold text-slate-800">Innovation Velocity</h3>
                    </div>
                    <p className="text-sm text-slate-500">Products in pipeline and average time per stage</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                        <span className="text-xs font-semibold text-slate-600">Active Products</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                        <span className="text-xs font-semibold text-slate-600">Avg Days</span>
                    </div>
                </div>
            </div>

            <div className="flex-1" style={{ minHeight: '240px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis
                            dataKey="stage"
                            stroke="#94a3b8"
                            style={{ fontSize: '13px', fontWeight: '600' }}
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
                            cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                        />
                        <Bar
                            dataKey="products"
                            radius={[8, 8, 0, 0]}
                            name="Products"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Stage Cards */}
            <div className="grid grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
                {data.map((stage) => (
                    <div key={stage.stage} className="flex flex-col items-center text-center">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                            {stage.stage}
                        </div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-slate-800">{stage.avgDays}</span>
                            <span className="text-xs text-slate-400 font-medium">days</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default InnovationVelocity;
