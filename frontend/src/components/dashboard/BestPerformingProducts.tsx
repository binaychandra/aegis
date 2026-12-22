import React from 'react';
import { Trophy, TrendingUp } from 'lucide-react';

interface Product {
    name: string;
    sales: number;
    growth: number;
    color: string;
}

const BestPerformingProducts: React.FC = () => {
    const products: Product[] = [
        { name: 'Premium Coffee Blend', sales: 8500, growth: 12.5, color: 'bg-caramel' },
        { name: 'Organic Green Tea', sales: 7800, growth: 18.2, color: 'bg-mint' },
        { name: 'Dark Chocolate Bar', sales: 7200, growth: 8.7, color: 'bg-cocoa' },
        { name: 'Natural Energy Drink', sales: 6900, growth: 22.3, color: 'bg-berry' },
        { name: 'Protein Cereal Mix', sales: 6500, growth: 15.1, color: 'bg-gold' },
    ];

    const maxSales = Math.max(...products.map(p => p.sales));

    return (
        <div className="card card-hover p-6 transition-all duration-300">
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                    <Trophy size={16} className="text-gold" />
                    <h2 className="font-display text-lg font-bold text-ink">Best Performing Products</h2>
                </div>
            </div>

            <div className="space-y-4">
                {products.map((product, index) => (
                    <div key={index} className="group">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold text-ink transition-colors">
                                {product.name}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-ink">${product.sales.toLocaleString()}</span>
                                <div className="flex items-center gap-0.5 text-mint">
                                    <TrendingUp size={10} />
                                    <span className="text-[10px] font-semibold">{product.growth}%</span>
                                </div>
                            </div>
                        </div>

                        {/* Horizontal Bar */}
                        <div className="relative h-7 bg-surface-2 rounded-lg overflow-hidden w-full">
                            <div
                                className={`h-full ${product.color} transition-all duration-500 rounded-lg flex items-center justify-end pr-2 group-hover:opacity-90`}
                                style={{ width: `${(product.sales / maxSales) * 100}%` }}
                            >
                                <span className="text-white text-[10px] font-bold opacity-90">
                                    {((product.sales / maxSales) * 100).toFixed(0)}%
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BestPerformingProducts;
