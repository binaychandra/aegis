import React from 'react';
import { ModeType } from '../types';
import ModeToggle from './ModeToggle';

interface HeaderProps {
    mode: ModeType;
    onModeChange: (mode: ModeType) => void;
}

const Header: React.FC<HeaderProps> = ({ mode, onModeChange }) => {
    return (
        <header className="w-full bg-white border-b border-border-color sticky top-0 z-50 shadow-sm">
            <div className="w-full h-16 px-8 flex items-center justify-between md:px-4">
                <div className="flex items-center">
                    <h1 className="text-2xl font-bold text-text-primary m-0 tracking-tighter md:text-xl">
                        NPD Studio
                    </h1>
                </div>
                <div className="flex items-center">
                    <div className="p-0">
                        <ModeToggle currentMode={mode} onToggle={onModeChange} />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
