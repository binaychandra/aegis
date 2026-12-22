import React, { useState } from 'react';
import { PanelLeftOpen, Plus, ArrowRight, FlaskConical } from 'lucide-react';
import Sidebar from '../layouts/NewSidebar';
import PageHeader from '../components/ui/PageHeader';
import NPDProductCard from '../components/npd/NPDProductCard';
import NPDFormModal from '../components/npd/NPDFormModal';
import { OutputDisplay } from '../components/prediction/PredictionDashboard';
import { API_BASE_URL } from '../config/api';

export interface NPDProduct {
    id: string;
    productName: string;
    country: string;
    category: string;
    launchDate: string;
    packGroup?: string;
    productRange?: string;
    segment?: string;
    superSegment?: string;
    baseNumberInMultipack?: string;
    flavor?: string;
    chocolateType?: string;
    saltContent?: string;
    levelOfSugar?: string;
    weightPerUnit?: number;
    listPricePerUnit?: number;
    predictionData?: any;
    similarityData?: any;
}

const NPDFormPage: React.FC = () => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [products, setProducts] = useState<NPDProduct[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<NPDProduct | null>(null);
    const [showDashboard, setShowDashboard] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    const handleAddProduct = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleEditProduct = (product: NPDProduct) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleDeleteProduct = (id: string) => {
        setProducts(products.filter(p => p.id !== id));
    };

    const handleDuplicateProduct = (product: NPDProduct) => {
        const newProduct = {
            ...product,
            id: Date.now().toString(),
            baseCode: '',
            scenario: 'Unnamed Scenario'
        };
        setProducts([...products, newProduct]);
    };

    const handleSaveProduct = (product: NPDProduct) => {
        if (editingProduct) {
            setProducts(products.map(p => p.id === product.id ? product : p));
        } else {
            setProducts([...products, product]);
        }
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleProceed = async () => {
        try {
            console.log('=== PROCEED BUTTON CLICKED ===');
            console.log('Processing products:', products);
            
            if (products.length === 0) {
                alert('No products to process!');
                return;
            }
            
            setIsLoading(true);
            
            const response = await fetch(`${API_BASE_URL}/api/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ products })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Prediction results:', data);
            
            if (data.success) {
                // Update products with prediction data
                const updatedProducts = products.map(product => {
                    const result = data.results.find((r: any) => r.product_id === product.id);
                    if (result && result.prediction) {
                        console.log('Prediction for product', product.id, ':', result.prediction);
                        return {
                            ...product,
                            predictionData: result.prediction,
                            similarityData: result.prediction.similar_products || [],
                            scenario: product.productName
                        };
                    }
                    return product;
                });
                
                console.log('Updated products with predictions:', updatedProducts);
                setProducts(updatedProducts);
                setShowDashboard(true);
            }
        } catch (error) {
            console.error('Prediction error:', error);
            alert(`Failed to get predictions: ${error}`);
        } finally {
            setIsLoading(false);
        }
    };

    const canAddMore = products.length < 6;

    // Show dashboard if predictions are loaded
    if (showDashboard) {
        console.log('Rendering dashboard with products:', products);
        return (
            <div className="flex h-full w-full overflow-hidden">
                {/* Sidebar */}
                <Sidebar
                    isCollapsed={isSidebarCollapsed}
                    toggleSidebar={toggleSidebar}
                    mode="manual"
                />

                {/* Dashboard Content */}
                <div className="flex-1 overflow-hidden">
                    <OutputDisplay
                        forms={products.map(p => {
                            console.log('Mapping product to form:', p.id, 'predictionData:', p.predictionData, 'similarityData:', p.similarityData);
                            return {
                                id: p.id,
                                scenario: p.productName,
                                predictionData: p.predictionData,
                                similarityData: p.similarityData || []
                            };
                        })}
                        distributionData={new Map()}
                        onBack={() => setShowDashboard(false)}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full overflow-hidden">
            {/* Sidebar */}
            <Sidebar
                isCollapsed={isSidebarCollapsed}
                toggleSidebar={toggleSidebar}
                mode="manual"
            />

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto bg-canvas relative">
                {/* Floating Toggle Button */}
                {isSidebarCollapsed && (
                    <button
                        onClick={toggleSidebar}
                        className="fixed left-4 bottom-4 z-50 p-3 bg-gold-glow text-[#2B1A12] rounded-full shadow-glow hover:shadow-lift transition-all duration-300"
                    >
                        <PanelLeftOpen size={24} />
                    </button>
                )}

                {/* Header */}
                <PageHeader
                    eyebrow="Concept Studio"
                    title="New Product Concept"
                    description="Add up to 6 product scenarios for analysis"
                    icon={FlaskConical}
                />

                <div className="max-w-[1600px] mx-auto py-8 px-8">

                    {/* Product Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8 justify-items-center pb-10 mb-8">
                        {products.map((product) => (
                            <NPDProductCard
                                key={product.id}
                                product={product}
                                onEdit={handleEditProduct}
                                onDelete={handleDeleteProduct}
                                onDuplicate={handleDuplicateProduct}
                            />
                        ))}

                        {/* Add New Card */}
                        {canAddMore && (
                            <button
                                onClick={handleAddProduct}
                                className="card card-hover group relative h-full w-[90%] sm:w-[92%] lg:w-[90%] xl:w-[88%] overflow-hidden border-dashed text-left transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className="flex h-full w-full flex-col justify-between p-5">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-base font-semibold text-ink">Add NPD Details</p>
                                            <p className="mt-0.5 text-xs text-muted">{products.length} / 6 scenarios added</p>
                                        </div>
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-caramel transition-transform duration-300 group-hover:scale-110">
                                            <Plus className="h-6 w-6" />
                                        </div>
                                    </div>
                                    <p className="mt-4 text-xs text-muted">Click to add a new product scenario for analysis.</p>
                                </div>
                            </button>
                        )}
                    </div>

                    {/* Action Buttons */}
                    {products.length > 0 && (
                        <div className="flex items-center justify-center gap-4 pt-8 border-t border-line">
                            <button
                                onClick={() => window.history.back()}
                                className="btn-secondary"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleProceed}
                                disabled={isLoading}
                                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Processing...' : 'Proceed'}
                                {!isLoading && <ArrowRight className="w-5 h-5" />}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* NPD Form Modal */}
            {isModalOpen && (
                <NPDFormModal
                    product={editingProduct}
                    onSave={handleSaveProduct}
                    onCancel={() => {
                        setIsModalOpen(false);
                        setEditingProduct(null);
                    }}
                />
            )}
        </div>
    );
};

export default NPDFormPage;
