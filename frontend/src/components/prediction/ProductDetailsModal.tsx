import React from 'react';
import { X } from 'lucide-react';
import { ProductForm, ClientData } from '../../types';

interface ProductDetailsModalProps {
  form: ProductForm;
  distributionData: ClientData[];
  onClose: () => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  form,
  distributionData,
  onClose,
}) => {

  const formGroups = [
    {
      title: 'Basic Information',
      fields: [
        { label: 'Base Code', value: form.baseCode },
        { label: 'Scenario', value: form.scenario },
        { label: 'Week Date', value: form.weekDate },
        { label: 'Level of Sugar', value: form.levelOfSugar },
      ],
    },
    {
      title: 'Product Classification',
      fields: [
        { label: 'Pack Group', value: form.packGroup },
        { label: 'Product Range', value: form.productRange },
        { label: 'Segment', value: form.segment },
        { label: 'Super Segment', value: form.superSegment },
      ],
    },
    {
      title: 'Product Specifications',
      fields: [
        { label: 'Base Number in Multipack', value: form.baseNumberInMultipack },
        { label: 'Flavor', value: form.flavor },
        { label: 'Chocolate Type', value: form.choco },
        { label: 'Salt Content', value: form.salty },
      ],
    },
    {
      title: 'Pricing and Weight',
      fields: [
        { label: 'Weight per Unit (ml)', value: form.weightPerUnitMl },
        { label: 'List Price per Unit (ml)', value: form.listPricePerUnitMl },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 bg-[#1A0F0A]/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="card shadow-lift max-w-3xl w-full max-h-[90vh] flex flex-col m-4">
      <div className="border-b border-line p-4 flex justify-between items-center">
        <h2 className="font-display text-xl font-semibold text-ink">Product Details</h2>
        <button
        onClick={onClose}
        className="p-1 hover:bg-surface-2 text-muted hover:text-ink rounded-full"
        >
        <X size={20} />
        </button>
      </div>
      <div className="p-6 space-y-6 overflow-y-auto scrollbar-thin">
          {formGroups.map((group) => (
            <div key={group.title} className="bg-surface-2 p-4 rounded-xl">
              <h3 className="font-medium text-ink mb-3">{group.title}</h3>
              <div className="grid grid-cols-2 gap-4">
                {group.fields.map((field) => (
                  <div key={field.label}>
                    <span className="text-sm text-muted">{field.label}</span>
                    <p className="font-medium text-ink">{field.value}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {distributionData.length > 0 && (
            <div className="bg-surface-2 p-4 rounded-xl">
              <h3 className="font-medium text-ink mb-3">Distribution Data</h3>
              <div className="h-64">
                <DistributionChart data={distributionData} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};