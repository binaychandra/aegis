import React from 'react';
import { Stats } from '../../types';

interface StatsCardProps {
    stats: Stats;
    icon: React.ReactNode;
    color: 'blue' | 'green' | 'purple' | 'orange';
}

const StatsCard: React.FC<StatsCardProps> = ({ stats, icon, color }) => {
    const isPositive = stats.trend === 'up';

    const colorStyles = {
        blue: {
            gradient: 'from-blue-500 to-blue-600',
            hoverBorder: 'hover:border-blue-500',
            iconGradient: 'from-blue-500 to-blue-600',
        },
        green: {
            gradient: 'from-emerald-500 to-emerald-600',
            hoverBorder: 'hover:border-emerald-500',
            iconGradient: 'from-emerald-500 to-emerald-600',
        },
        purple: {
            gradient: 'from-violet-500 to-violet-600',
            hoverBorder: 'hover:border-violet-500',
            iconGradient: 'from-violet-500 to-violet-600',
        },
        orange: {
            gradient: 'from-amber-500 to-amber-600',
            hoverBorder: 'hover:border-amber-500',
            iconGradient: 'from-amber-500 to-amber-600',
        },
    };

    const currentStyle = colorStyles[color];

    return (
        <div className={`
      bg-white border border-border-color rounded-xl p-5 
      transition-all duration-300 shadow-sm relative overflow-hidden 
      flex flex-col justify-between h-full 
      hover:-translate-y-0.5 hover:shadow-md
      ${currentStyle.hoverBorder}
    `}>
            {/* Top Border Gradient */}
            <div className={`absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r ${currentStyle.gradient}`} />

            <div className="flex justify-between items-start mb-3">
                <div className={`
          w-[42px] h-[42px] rounded-[10px] flex items-center justify-center text-white shadow-sm 
          bg-gradient-to-br ${currentStyle.iconGradient}
        `}>
                    {/* Clone icon to enforce size if needed, though Lucide icons usually respect parent or props */}
                    {React.cloneElement(icon as React.ReactElement, { size: 20 })}
                </div>
                <div className={`
          text-xs font-semibold px-2 py-1 rounded-md tracking-wide border
          ${isPositive
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-300'
                        : 'text-red-600 bg-red-50 border-red-300'}
        `}>
                    {stats.change}
                </div>
            </div>

            <div className="flex flex-col gap-0.5">
                <div className="text-3xl font-bold text-text-primary leading-tight tracking-tight">
                    {stats.value}
                </div>
                <div className="text-sm font-medium text-text-secondary">
                    {stats.label}
                </div>
            </div>
        </div>
    );
};

export default StatsCard;
