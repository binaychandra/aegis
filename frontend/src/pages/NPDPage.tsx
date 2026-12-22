import React from 'react';
import { Plus, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProductTable from '../components/npd/ProductTable';
import PageHeader from '../components/ui/PageHeader';

const NPDPage: React.FC = () => {
    const navigate = useNavigate();

    const handleAddNewProduct = () => {
        navigate('/npd/form');
    };

    return (
        <div className="flex-1 overflow-y-auto bg-canvas relative h-full w-full">
            <PageHeader
                eyebrow="Innovation Pipeline"
                title="New Product Development"
                description="Track and manage your product development pipeline"
                icon={Layers}
                status={{ label: 'Active', tone: 'gold' }}
                actions={
                    <button className="btn-primary" onClick={handleAddNewProduct}>
                        <Plus className="w-5 h-5" />
                        Add New Product
                    </button>
                }
            />

            <div className="max-w-[1600px] mx-auto py-8 px-8 flex flex-col gap-8 md:px-4 md:py-6">

                {/* Active Products Table */}
                <div className="animate-fade-in-up">
                    <ProductTable />
                </div>
            </div>
        </div>
    );
};

export default NPDPage;
