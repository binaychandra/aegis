import React, { useState, useEffect } from 'react';
import { LineChart, ArrowLeft } from 'lucide-react';
import PageHeader from '../ui/PageHeader';
import { ProductForm, ProductOutput, ClientData } from '../../types';
import { RetailerCard, type RetailerKey } from './RetailerCard';
import { ProductDetailsModal } from './ProductDetailsModal';
import { PredictionChart } from './PredictionChart';
import { RetailerDoughnut } from './DoughnutChart';
import { DashboardTable } from './TabularDetails';
// import StackedDistributionArea from './StackedArea';


interface OutputDisplayProps {
  forms: ProductForm[];
  distributionData: Map<string, ClientData[]>;
  onBack: () => void;
}

export const OutputDisplay: React.FC<OutputDisplayProps> = ({
  forms,
  distributionData,
  onBack,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [outputData, setOutputData] = useState<ProductOutput[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleProductSelect = (productId: string) => {
    console.log('Selecting product:', productId);
    setSelectedProductId(productId);
    const selectedForm = forms.find(f => f.id === productId);
    if (!selectedForm) {
      setError('Selected product not found');
      return;
    }
    console.log('Selected Form:', selectedForm);
    console.log('Selected Form prediction data:', selectedForm.predictionData);
    console.log('Selected Form similarity data:', selectedForm.similarityData);

    // Always create an output entry, even if there's no prediction data
    const output: ProductOutput = {
      productId: selectedForm.id,
      scenarioName: selectedForm.scenario || `Scenario ${selectedForm.id}`,
      predictionData: selectedForm.predictionData || null,
      similarityData: selectedForm.similarityData || null,
    };
    setOutputData(prev => {
      const existing = prev.filter(p => p.productId !== productId);
      return [...existing, output];
    });

    // Clear any previous errors
    setError(null);
  };

  const selectedOutput = outputData.find(o => o.productId === selectedProductId);
  const selectedForm = forms.find(f => f.id === selectedProductId);

  // Initialize output data from forms and select first product
  useEffect(() => {
    console.log('Forms received in OutputDisplay:', forms);
    console.log('Number of forms:', forms.length);
    
    if (forms.length > 0) {
      // Set the first product as selected if none is selected
      if (!selectedProductId) {
        console.log('Selecting first product:', forms[0].id);
        handleProductSelect(forms[0].id);
      }
      
      // Update output data for all forms, including those without prediction data
      const outputs = forms.map(form => {
        console.log(`Processing form ${form.id}:`, form);
        console.log(`Form ${form.id} prediction data:`, form.predictionData);
        console.log(`Form ${form.id} similarity data:`, form.similarityData);
        
        return {
          productId: form.id,
          scenarioName: form.scenario || `Scenario ${form.id}`,
          predictionData: form.predictionData || null,
          similarityData: form.similarityData || null,
        };
      });
      
      console.log('Setting output data for all forms:', outputs);
      setOutputData(outputs);
    }
  }, [forms]);

  // Log when output data changes
  useEffect(() => {
    console.log('Output data updated:', outputData);
  }, [outputData]);

  // Log when selected output changes
  useEffect(() => {
    console.log('Selected output:', selectedOutput);
  }, [selectedOutput]);

  return (
    <div className="min-h-screen bg-canvas flex flex-col h-full">
      {/* Page Header with product tabs and back action */}
      <PageHeader
        eyebrow="Launch Forecast"
        title="Prediction Results"
        description="NPD Product Analysis"
        icon={LineChart}
        actions={
          <button onClick={onBack} className="btn-secondary whitespace-nowrap">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        }
      >
        <div className="flex items-center gap-2">
          <span className="eyebrow">Products:</span>
          <div className="flex gap-1.5 overflow-x-auto">
            {forms.map((form) => (
              <button
                key={form.id}
                onClick={() => handleProductSelect(form.id)}
                className={`
                  px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 rounded-xl
                  ${selectedProductId === form.id
                    ? 'bg-gold-glow text-[#2B1A12] shadow-glow'
                    : 'bg-surface text-muted border border-line hover:bg-surface-2 hover:text-ink'
                  }
                `}
              >
                {form.scenario || `Product ${form.id}`}
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {error ? (
          <div className="bg-danger/10 border border-danger/30 text-danger p-4 rounded-xl">
            {error}
          </div>
        ) : selectedOutput ? (
          <div className="space-y-6 pb-16">
            {/* Scenario Title */}
            {/* <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-muted">
              Prediction Dashboard : {selectedForm?.scenario || 'Unnamed Scenario'}
              </h1>
              <div className="flex-1 h-px bg-gradient-to-r from-line to-transparent" />
            </div> */}
            
            {/* Retailer Cards Section */}
            <section className="card p-6">
              <div className="flex items-center mb-6">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Top Retailer Sales
                </h2>
                <div className="ml-4 h-px bg-line flex-1" />
              </div>
              
              <div className="flex gap-3 justify-between">
                {selectedOutput?.predictionData && ['ASDA', 'MORRISONS', 'SAINSBURYS', 'TESCO'].map((retailer) => (
                  <div key={retailer} className="w-[23%]">
                    <RetailerCard
                      retailer={retailer as RetailerKey}
                      data={selectedOutput.predictionData}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Chart Section */}
            <section className="card p-6">
              <div className="flex items-center mb-6">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Total Market Sales
                </h2>
                <div className="ml-4 h-px bg-line flex-1" />
              </div>
              
              <div className="flex gap-6">
                {/* Line Chart Card */}
                <div className="bg-surface p-4 rounded-xl border border-line w-[65%]">
                  <div className="h-[350px]">
                    {selectedOutput.predictionData ? (
                      <PredictionChart
                        data={selectedOutput.predictionData}
                        scenarioName={selectedOutput.scenarioName}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted">
                        No prediction data available for this product
                      </div>
                    )}
                  </div>
                </div>

                {/* Doughnut Chart Card */}
                <div className="bg-surface p-4 rounded-xl border border-line w-[35%]">
                  <div className="h-[350px]">
                    {selectedOutput.predictionData ? (
                      <RetailerDoughnut
                        data={selectedOutput.predictionData}
                        scenarioName={selectedOutput.scenarioName}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted">
                        No prediction data available for this product
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Footnotes */}
              <div className="mt-4 text-xs text-muted">
                * All the predicted distributions are displayed for one year from the launch date.
              </div>
            </section>

            {/* Similarity Basecodes Section */}
            <section className="card p-4">
              <div className="flex items-center mb-6">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Similar Product Details
                </h2>
                <div className="ml-4 h-px bg-line flex-1" />
              </div>
              
              <div className="w-full pb-4">
                {selectedOutput?.similarityData ? (
                  <DashboardTable
                    data={selectedOutput.similarityData}
                    scenarioName={selectedOutput.scenarioName}
                  />
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted">
                    No similarity data available
                  </div>
                )}
              </div>
              
            </section>

          </div>
        ) : (
          <div className="flex items-center justify-center h-64 text-muted">
            Select a product to view predictions
          </div>
        )}
      </div>

      {showDetailsModal && selectedForm && (
        <ProductDetailsModal
          form={selectedForm}
          distributionData={distributionData.get(selectedForm.id) || []}
          onClose={() => setShowDetailsModal(false)}
        />
      )}
    </div>
  );

  useEffect(() => {
    console.log('selectedOutput:', selectedOutput);
    console.log('selectedOutput.predictionData:', selectedOutput?.predictionData);
  }, [selectedOutput]);
};