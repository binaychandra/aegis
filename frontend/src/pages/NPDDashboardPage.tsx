import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../layouts/NewSidebar';
import { OutputDisplay } from '../components/prediction/PredictionDashboard';

interface NPDData {
    npd_id: string;
    input: {
        product_id: string;
        product_name: string;
        country: string;
        category: string;
        launch_date: string;
        pack_group?: string;
        product_range?: string;
        segment?: string;
        super_segment?: string;
        base_number_in_multipack?: string;
        flavor?: string;
        chocolate_type?: string;
        salt_content?: string;
        level_of_sugar?: string;
        weight_per_unit?: number;
        list_price_per_unit?: number;
        creation_date: string;
        created_by: string;
    };
    predictions: Array<{
        year_month: string;
        tesco: number;
        sainsburys: number;
        asda: number;
        morrisons: number;
        others: number;
        total_prediction: number;
    }>;
    similarities: Array<{
        product_name: string;
        product_id: string;
        market_share: number;
        similarity_percentage: number;
    }>;
}

interface LocationState {
    npdData: NPDData[];
}

const NPDDashboardPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

    const { npdData } = (location.state as LocationState) || { npdData: [] };

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    const handleBack = () => {
        navigate('/npd');
    };

    // Transform NPD data to ProductForm format expected by OutputDisplay
    const transformedForms = npdData.map(npd => {
        // Transform predictions to the format expected by PredictionDashboard
        // The components expect monthly_predictions array with specific retailer fields
        const predictionData = npd.predictions && npd.predictions.length > 0 ? {
            monthly_predictions: npd.predictions.map(p => ({
                year_month: p.year_month,
                TESCO: p.tesco,
                SAINSBURYS: p.sainsburys,
                ASDA: p.asda,
                MORRISONS: p.morrisons,
                Others: p.others,
                monthly_predicted_sell_in: p.total_prediction
            })),
            similar_products: npd.similarities || []
        } : null;

        // Transform similarity data
        const similarityData = npd.similarities || [];

        return {
            id: npd.npd_id,
            scenario: npd.input.product_name,
            productName: npd.input.product_name,
            category: npd.input.category,
            country: npd.input.country,
            launchDate: npd.input.launch_date,
            predictionData: predictionData,
            similarityData: similarityData
        };
    });

    console.log('NPDDashboardPage - Received NPD data:', npdData);
    console.log('NPDDashboardPage - Transformed forms:', transformedForms);

    return (
        <div className="flex h-full w-full overflow-hidden bg-canvas">
            {/* Sidebar */}
            <Sidebar
                isCollapsed={isSidebarCollapsed}
                toggleSidebar={toggleSidebar}
                mode="manual"
            />

            {/* Dashboard Content */}
            <div className="flex-1 overflow-hidden">
                <OutputDisplay
                    forms={transformedForms}
                    distributionData={new Map()}
                    onBack={handleBack}
                />
            </div>
        </div>
    );
};

export default NPDDashboardPage;
