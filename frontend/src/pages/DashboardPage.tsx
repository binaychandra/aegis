import React from 'react';
import { LayoutDashboard } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import SalesMetricsCards from '../components/dashboard/SalesMetricsCards';
import ProductSalesChart from '../components/dashboard/ProductSalesChart';
import TrendingNews from '../components/dashboard/TrendingNews';
import BestPerformingProducts from '../components/dashboard/BestPerformingProducts';
import RetailerDistribution from '../components/dashboard/RetailerDistribution';

const DashboardPage: React.FC = () => {
    return (
        <div className="flex-1 overflow-y-auto bg-canvas relative h-full w-full">
            <PageHeader
                eyebrow="Portfolio Overview"
                title="Analytics Dashboard"
                description="Real-time insights and performance metrics for your confectionery portfolio"
                icon={LayoutDashboard}
                status={{ label: 'Live', tone: 'mint' }}
            />

            {/* Main Content */}
            <div className="max-w-[1600px] mx-auto py-8 px-8 flex flex-col gap-8 md:px-4 md:py-6">
                {/* Sales Metrics Cards */}
                <div className="animate-fade-in-up">
                    <SalesMetricsCards />
                </div>

                {/* Product Sales Chart/Trending News Row */}
                <div className="flex gap-6 animate-fade-in-up">
                    <div style={{ width: '60%' }}>
                        <ProductSalesChart />
                    </div>
                    <div style={{ width: '40%' }}>
                        <TrendingNews />
                    </div>
                </div>

                {/* Retailer Distribution/Best Performing Products Row */}
                <div className="flex gap-6 animate-fade-in-up">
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

export default DashboardPage;
