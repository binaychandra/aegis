import React from 'react';
import { Sparkles, TrendingUp, Database, Brain, Layers } from 'lucide-react';
import SalesMetricsCards from '../components/dashboard/SalesMetricsCards';
import ProductSalesChart from '../components/dashboard/ProductSalesChart';
import TrendingNews from '../components/dashboard/TrendingNews';
import BestPerformingProducts from '../components/dashboard/BestPerformingProducts';
import RetailerDistribution from '../components/dashboard/RetailerDistribution';

const HomePage: React.FC = () => {
    return (
        <div className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-slate-50 relative h-full w-full">
            {/* Hero Header Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-900 via-yellow-800 to-orange-900">
                {/* Animated Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 left-0 w-full h-full" 
                         style={{
                             backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.3) 0%, transparent 50%),
                                             radial-gradient(circle at 80% 80%, rgba(255, 220, 180, 0.4) 0%, transparent 50%),
                                             radial-gradient(circle at 40% 20%, rgba(255, 200, 150, 0.3) 0%, transparent 50%)`,
                         }}
                    />
                </div>

                {/* Decorative Elements */}
                <div className="absolute top-10 right-20 w-32 h-32 bg-gradient-to-br from-yellow-400/20 to-orange-400/20 rounded-full blur-3xl" />
                <div className="absolute bottom-10 left-20 w-40 h-40 bg-gradient-to-br from-amber-400/20 to-red-400/20 rounded-full blur-3xl" />

                <div className="max-w-[1600px] mx-auto px-8 py-8 relative">
                    <div className="flex items-center justify-between">
                        {/* Left Content */}
                        <div className="flex-1 pr-12">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30 shadow-lg">
                                    <Sparkles className="w-5 h-5 text-amber-100" />
                                </div>
                                <span className="text-amber-100 font-semibold text-sm tracking-wide uppercase">
                                    Welcome to Aegis
                                </span>
                            </div>
                            
                            <h1 className="text-3xl font-bold text-white mb-3 leading-tight">
                                AI-Powered Intelligence for
                                <span className="block mt-1 bg-gradient-to-r from-amber-200 via-yellow-200 to-orange-200 bg-clip-text text-transparent">
                                    FMCG Innovation
                                </span>
                            </h1>
                            
                            <p className="text-amber-50/90 text-base leading-relaxed max-w-2xl mb-5">
                                Transform your product development with advanced analytics, predictive insights, 
                                and intelligent automation tailored for the confectionery industry.
                            </p>

                            {/* Key Features */}
                            <div className="grid grid-cols-2 gap-3 max-w-xl">
                                <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/20">
                                    <TrendingUp className="w-4 h-4 text-emerald-300 flex-shrink-0" />
                                    <div>
                                        <h3 className="text-white font-semibold text-sm">Sales Analytics</h3>
                                        <p className="text-amber-100/80 text-xs">Real-time tracking</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/20">
                                    <Brain className="w-4 h-4 text-blue-300 flex-shrink-0" />
                                    <div>
                                        <h3 className="text-white font-semibold text-sm">AI Predictions</h3>
                                        <p className="text-amber-100/80 text-xs">Demand forecasting</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/20">
                                    <Layers className="w-4 h-4 text-purple-300 flex-shrink-0" />
                                    <div>
                                        <h3 className="text-white font-semibold text-sm">NPD Pipeline</h3>
                                        <p className="text-amber-100/80 text-xs">Product launches</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/20">
                                    <Database className="w-4 h-4 text-cyan-300 flex-shrink-0" />
                                    <div>
                                        <h3 className="text-white font-semibold text-sm">Knowledge Base</h3>
                                        <p className="text-amber-100/80 text-xs">Data insights</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Visual Element */}
                        <div className="hidden lg:block">
                            <div className="relative">
                                {/* Decorative Card */}
                                <div className="w-64 bg-gradient-to-br from-white/25 to-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/30 shadow-2xl">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg">
                                            <TrendingUp className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-white/80 text-xs font-medium">Platform Status</p>
                                            <p className="text-white text-base font-bold">All Systems Active</p>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-white/90 text-sm">Products Tracked</span>
                                            <span className="text-white font-bold text-sm">1,247</span>
                                        </div>
                                        <div className="w-full bg-white/20 rounded-full h-1.5">
                                            <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-1.5 rounded-full" style={{width: '78%'}} />
                                        </div>
                                        
                                        <div className="flex items-center justify-between">
                                            <span className="text-white/90 text-sm">AI Models Ready</span>
                                            <span className="text-white font-bold text-sm">4/4</span>
                                        </div>
                                        <div className="w-full bg-white/20 rounded-full h-1.5">
                                            <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-1.5 rounded-full" style={{width: '100%'}} />
                                        </div>
                                        
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-white/90 text-sm">Data Freshness</span>
                                            <span className="text-emerald-300 font-bold text-sm">Live</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Badge */}
                                <div className="absolute -top-3 -right-3 bg-gradient-to-br from-emerald-500 to-emerald-700 text-white px-3 py-1.5 rounded-full shadow-xl border-4 border-white/20 backdrop-blur-sm">
                                    <p className="text-xs font-bold">🍫 Confectionery AI</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-[1600px] mx-auto py-8 px-8 flex flex-col gap-8 md:px-4 md:py-6">
                {/* Sales Metrics Cards */}
                <div className="animate-[fadeInUp_0.3s_ease-out]">
                    <SalesMetricsCards />
                </div>

                {/* Product Sales Chart/Trending News Row */}
                <div className="flex gap-6 animate-[fadeInUp_0.4s_ease-out]">
                    <div style={{ width: '60%' }}>
                        <ProductSalesChart />
                    </div>
                    <div style={{ width: '40%' }}>
                        <TrendingNews />
                    </div>
                </div>

                {/* Retailer Distribution/Best Performing Products Row */}
                <div className="flex gap-6 animate-[fadeInUp_0.5s_ease-out]">
                    <div style={{ width: '40%' }}>
                        <RetailerDistribution />
                    </div>
                    <div style={{ width: '60%' }}>
                        <BestPerformingProducts />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;

