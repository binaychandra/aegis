import React from 'react';
import { ModeType } from '../types';

interface ModeToggleProps {
    currentMode: ModeType;
    onToggle: (mode: ModeType) => void;
}

const ModeToggle: React.FC<ModeToggleProps> = ({ currentMode, onToggle }) => {
    return (
        <div className="p-0">
            <div className="relative flex bg-slate-100 rounded-lg p-1 border border-slate-200 w-[180px]">
                <button
                    className={`
            relative z-10 flex-1 px-4 py-1.5 text-sm font-medium transition-colors duration-200 rounded-md focus:outline-none
            ${currentMode === 'manual' ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'}
          `}
                    onClick={() => onToggle('manual')}
                >
                    Manual
                </button>
                <button
                    className={`
            relative z-10 flex-1 px-4 py-1.5 text-sm font-medium transition-colors duration-200 rounded-md focus:outline-none
            ${currentMode === 'agent' ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'}
          `}
                    onClick={() => onToggle('agent')}
                >
                    Agent
                </button>

                {/* Sliding Background */}
                <div
                    className={`
            absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-md shadow-sm 
            transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
            ${currentMode === 'agent' ? 'left-[calc(50%+2px)]' : 'left-1'}
          `}
                />
            </div>
        </div>
    );
};

export default ModeToggle;
