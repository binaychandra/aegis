import React, { useState } from 'react';

interface CountryData {
    name: string;
    code: string;
    sales: number;
    color: string;
}

const SalesByCountry: React.FC = () => {
    const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

    const countries: CountryData[] = [
        { name: 'United States', code: 'US', sales: 2850, color: '#10b981' },
        { name: 'China', code: 'CN', sales: 2340, color: '#14b8a6' },
        { name: 'United Kingdom', code: 'GB', sales: 1560, color: '#3b82f6' },
        { name: 'Germany', code: 'DE', sales: 1420, color: '#6366f1' },
        { name: 'Japan', code: 'JP', sales: 1280, color: '#8b5cf6' },
        { name: 'France', code: 'FR', sales: 980, color: '#a855f7' },
        { name: 'India', code: 'IN', sales: 850, color: '#ec4899' },
        { name: 'Brazil', code: 'BR', sales: 720, color: '#f97316' },
    ];

    const maxSales = Math.max(...countries.map(c => c.sales));

    const getOpacity = (sales: number) => {
        return 0.3 + (sales / maxSales) * 0.7;
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-all duration-300 h-full flex flex-col">
            <h2 className="text-lg font-bold text-slate-800 mb-5">Sales by countries</h2>

            {/* World Map Visualization */}
            <div className="flex-1 flex items-center justify-center mb-6 min-h-[200px] bg-slate-50 rounded-lg p-4">
                <svg viewBox="0 0 1000 500" className="w-full h-full max-h-[240px]">
                    {/* Simplified World Map */}
                    {/* North America - USA */}
                    <path d="M 100 120 L 180 100 L 250 110 L 280 140 L 260 180 L 220 190 L 180 170 L 120 150 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'United States' ? countries[0].color : countries[0].color,
                            opacity: hoveredCountry === 'United States' ? 1 : getOpacity(countries[0].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('United States')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />

                    {/* South America - Brazil */}
                    <path d="M 280 280 L 320 260 L 360 270 L 380 310 L 360 350 L 320 340 L 290 320 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'Brazil' ? countries[7].color : countries[7].color,
                            opacity: hoveredCountry === 'Brazil' ? 1 : getOpacity(countries[7].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('Brazil')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />

                    {/* Europe - UK */}
                    <path d="M 460 100 L 480 95 L 495 105 L 490 120 L 475 125 L 465 115 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'United Kingdom' ? countries[2].color : countries[2].color,
                            opacity: hoveredCountry === 'United Kingdom' ? 1 : getOpacity(countries[2].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('United Kingdom')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />

                    {/* Europe - Germany */}
                    <path d="M 510 110 L 535 105 L 550 120 L 545 135 L 525 140 L 510 130 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'Germany' ? countries[3].color : countries[3].color,
                            opacity: hoveredCountry === 'Germany' ? 1 : getOpacity(countries[3].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('Germany')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />

                    {/* Europe - France */}
                    <path d="M 485 130 L 510 125 L 520 145 L 510 160 L 490 155 L 485 140 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'France' ? countries[5].color : countries[5].color,
                            opacity: hoveredCountry === 'France' ? 1 : getOpacity(countries[5].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('France')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />

                    {/* Asia - China */}
                    <path d="M 720 140 L 790 130 L 830 150 L 820 190 L 780 200 L 730 180 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'China' ? countries[1].color : countries[1].color,
                            opacity: hoveredCountry === 'China' ? 1 : getOpacity(countries[1].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('China')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />

                    {/* Asia - India */}
                    <path d="M 680 200 L 715 190 L 730 215 L 720 240 L 690 235 L 680 220 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'India' ? countries[6].color : countries[6].color,
                            opacity: hoveredCountry === 'India' ? 1 : getOpacity(countries[6].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('India')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />

                    {/* Asia - Japan */}
                    <path d="M 860 150 L 885 145 L 900 165 L 895 185 L 870 190 L 860 170 Z"
                        className="stroke-white stroke-2 transition-all cursor-pointer"
                        style={{
                            fill: hoveredCountry === 'Japan' ? countries[4].color : countries[4].color,
                            opacity: hoveredCountry === 'Japan' ? 1 : getOpacity(countries[4].sales)
                        }}
                        onMouseEnter={() => setHoveredCountry('Japan')}
                        onMouseLeave={() => setHoveredCountry(null)}
                    />
                </svg>
            </div>

            {/* Country List */}
            <div className="space-y-2.5">
                {countries.map((country, index) => (
                    <div
                        key={index}
                        className="flex items-center justify-between group cursor-pointer transition-all"
                        onMouseEnter={() => setHoveredCountry(country.name)}
                        onMouseLeave={() => setHoveredCountry(null)}
                    >
                        <div className="flex items-center gap-2 flex-1">
                            <div
                                className="w-2 h-2 rounded-full shrink-0 transition-transform"
                                style={{
                                    backgroundColor: country.color,
                                    transform: hoveredCountry === country.name ? 'scale(1.5)' : 'scale(1)'
                                }}
                            ></div>
                            <span className={`text-xs font-medium transition-all ${hoveredCountry === country.name ? 'text-slate-900 font-semibold' : 'text-slate-700'}`}>
                                {country.name}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full transition-all duration-500"
                                    style={{
                                        width: `${(country.sales / maxSales) * 100}%`,
                                        backgroundColor: country.color
                                    }}
                                ></div>
                            </div>
                            <span className={`text-xs font-bold transition-all ${hoveredCountry === country.name ? 'text-slate-900 scale-110' : 'text-slate-800'}`}>
                                ${country.sales}K
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Legend */}
            <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Sales Volume</span>
                    <div className="flex items-center gap-2">
                        <span>Low</span>
                        <div className="w-20 h-2 rounded-full bg-gradient-to-r from-orange-200 via-purple-300 to-emerald-400"></div>
                        <span>High</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SalesByCountry;
