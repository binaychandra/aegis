import React from 'react';
import { Lightbulb, FileText, Code, Factory, Rocket, ArrowRight } from 'lucide-react';

interface StageData {
    name: string;
    icon: React.ReactNode;
    count: number;
    color: string;
    bgColor: string;
}

const NPDPipeline: React.FC = () => {
    const stages: StageData[] = [
        {
            name: 'Ideation',
            icon: <Lightbulb size={24} />,
            count: 8,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50'
        },
        {
            name: 'Planning',
            icon: <FileText size={24} />,
            count: 5,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50'
        },
        {
            name: 'Development',
            icon: <Code size={24} />,
            count: 12,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50'
        },
        {
            name: 'Production',
            icon: <Factory size={24} />,
            count: 7,
            color: 'text-orange-600',
            bgColor: 'bg-orange-50'
        },
        {
            name: 'Launch',
            icon: <Rocket size={24} />,
            count: 3,
            color: 'text-rose-600',
            bgColor: 'bg-rose-50'
        }
    ];

    const totalProducts = stages.reduce((sum, stage) => sum + stage.count, 0);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-800 mb-1">NPD Pipeline</h3>
                <p className="text-sm text-slate-500">Track products across development stages • <span className="font-semibold text-slate-700">{totalProducts} Total Products</span></p>
            </div>

            <div className="flex items-center justify-between gap-3">
                {stages.map((stage, index) => (
                    <React.Fragment key={stage.name}>
                        {/* Stage Card */}
                        <div className="flex-1 group cursor-pointer">
                            <div
                                className={`${stage.bgColor} border-2 border-slate-200 rounded-xl p-4 transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-slate-300`}
                            >
                                <div className="flex flex-col items-center gap-3">
                                    {/* Icon */}
                                    <div className={`${stage.color} transition-transform duration-300 group-hover:scale-110`}>
                                        {stage.icon}
                                    </div>

                                    {/* Stage Name */}
                                    <h4 className="text-sm font-bold text-slate-800 text-center">
                                        {stage.name}
                                    </h4>

                                    {/* Count Badge */}
                                    <div className="bg-white rounded-full px-4 py-1.5 shadow-sm border border-slate-200">
                                        <span className="text-lg font-bold text-slate-800">{stage.count}</span>
                                        <span className="text-xs text-slate-500 ml-1">products</span>
                                    </div>

                                    {/* Percentage */}
                                    <div className="text-xs text-slate-500 font-medium">
                                        {((stage.count / totalProducts) * 100).toFixed(0)}%
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Arrow Connector */}
                        {index < stages.length - 1 && (
                            <div className="flex items-center justify-center flex-shrink-0">
                                <ArrowRight size={20} className="text-slate-400" />
                            </div>
                        )}
                    </React.Fragment>
                ))}
            </div>
        </div>
    );
};

export default NPDPipeline;
