import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { NPDProduct } from '../../pages/NPDFormPage';
import npdConfigData from '../../config/npd-options.json';

console.log('=== NPD Config Data on module load ===', npdConfigData);

interface NPDFormModalProps {
    product: NPDProduct | null;
    onSave: (product: NPDProduct) => void;
    onCancel: () => void;
}

interface FieldConfig {
    base_number_in_multipack: string[];
    choco: string[];
    flavour: string[];
    level_of_sugar: string[];
    pack_group: string[];
    product_range: string[];
    salty: string[];
    segment: string[];
    supersegment: string[];
}

const categoryHeaderGradients: Record<string, { gradient: string; border: string }> = {
    CHOCOLATE: {
        gradient: 'bg-gradient-to-br from-caramel/25 via-gold/10 to-surface',
        border: 'border-caramel/30'
    },
    BISCUIT: {
        gradient: 'bg-gradient-to-br from-gold/25 via-gold/10 to-surface',
        border: 'border-gold/30'
    },
    CHEESE: {
        gradient: 'bg-gradient-to-br from-mint/20 via-mint/5 to-surface',
        border: 'border-mint/30'
    },
    GUM_AND_CANDY: {
        gradient: 'bg-gradient-to-br from-berry/20 via-berry/5 to-surface',
        border: 'border-berry/30'
    },
    default: {
        gradient: 'bg-gradient-to-br from-surface-2 via-surface-2 to-surface',
        border: 'border-line'
    }
};

const NPDFormModal: React.FC<NPDFormModalProps> = ({ product, onSave, onCancel }) => {
    const [formData, setFormData] = useState<NPDProduct>({
        id: product?.id || Date.now().toString(),
        productName: product?.productName || '',
        country: product?.country || 'United Kingdom',
        category: product?.category || 'CHOCOLATE',
        launchDate: product?.launchDate || '',
        packGroup: product?.packGroup || '',
        productRange: product?.productRange || '',
        segment: product?.segment || '',
        superSegment: product?.superSegment || '',
        baseNumberInMultipack: product?.baseNumberInMultipack || '',
        flavor: product?.flavor || '',
        chocolateType: product?.chocolateType || '',
        saltContent: product?.saltContent || '',
        levelOfSugar: product?.levelOfSugar || '',
        weightPerUnit: product?.weightPerUnit || 0,
        listPricePerUnit: product?.listPricePerUnit || 0,
    });

    const [fieldConfig, setFieldConfig] = useState<FieldConfig | null>(null);

    // Load initial configuration on mount
    useEffect(() => {
        console.log('NPD Config Data:', npdConfigData);
        const countryKey = formData.country === 'United Kingdom' ? 'UnitedKingdom' : 'Ireland';
        const categoryKey = formData.category.toUpperCase().replace(/ /g, '_');
        
        console.log('Looking for:', countryKey, categoryKey);
        // @ts-ignore
        const config = npdConfigData?.[countryKey]?.[categoryKey];
        console.log('Found config:', config);
        
        if (config) {
            setFieldConfig(config);
        }
    }, []);

    // Update field configuration when country/category changes
    useEffect(() => {
        if (formData.country && formData.category) {
            const countryKey = formData.country === 'United Kingdom' ? 'UnitedKingdom' : 'Ireland';
            const categoryKey = formData.category.toUpperCase().replace(/ /g, '_');
            
            console.log('Category changed to:', countryKey, categoryKey);
            // @ts-ignore
            const config = npdConfigData?.[countryKey]?.[categoryKey];
            console.log('Config for category:', config);
            
            if (config) {
                setFieldConfig(config);
                
                // Reset dependent fields when country/category changes
                if (!product || product.country !== formData.country || product.category !== formData.category) {
                    setFormData(prev => ({
                        ...prev,
                        packGroup: '',
                        productRange: '',
                        segment: '',
                        superSegment: '',
                        baseNumberInMultipack: '',
                        flavor: '',
                        chocolateType: '',
                        saltContent: '',
                        levelOfSugar: ''
                    }));
                }
            } else {
                setFieldConfig(null);
            }
        } else {
            setFieldConfig(null);
        }
    }, [formData.country, formData.category, product]);

    const handleInputChange = (field: keyof NPDProduct, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validation
        if (!formData.country || !formData.category) {
            alert('Please select Country and Category');
            return;
        }
        
        onSave(formData);
    };

    const isFieldAvailable = (fieldName: keyof FieldConfig) => {
        return fieldConfig && fieldConfig[fieldName] !== undefined;
    };

    const isFieldEnabled = (fieldName: keyof FieldConfig) => {
        return fieldConfig && fieldConfig[fieldName] && Array.isArray(fieldConfig[fieldName]) && fieldConfig[fieldName].length > 0;
    };

    const categoryKey = formData.category?.toUpperCase();
    console.log('Category for header:', categoryKey, 'Theme:', categoryHeaderGradients[categoryKey]);
    const headerTheme = categoryHeaderGradients[categoryKey] || categoryHeaderGradients.default;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0F0A]/60 backdrop-blur-sm">
            <div className="card shadow-lift w-full max-w-4xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className={`${headerTheme.gradient} border-b ${headerTheme.border} px-6 py-3 flex items-center justify-between`}>
                    <h2 className="font-display text-lg font-semibold text-ink">Product Details</h2>
                    <button
                        onClick={onCancel}
                        className="p-1 hover:bg-surface-2 rounded-lg transition-colors"
                    >
                        <X className="w-6 h-6 text-muted" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)] bg-canvas">
                    <div className="p-6 space-y-6">
                        {/* Basic Information */}
                        <div className="bg-surface-2 p-5 rounded-xl">
                            <div className="mb-4">
                                <h3 className="text-base font-semibold text-ink">Basic Information</h3>
                            </div>
                            <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-muted mb-1.5">
                                        Product Name <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.productName}
                                        onChange={(e) => handleInputChange('productName', e.target.value)}
                                        placeholder="Enter Product Name"
                                        className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted mb-1.5">
                                        Category <span className="text-danger">*</span>
                                    </label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => handleInputChange('category', e.target.value)}
                                        className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
                                        required
                                    >
                                        <option value="">Select Category</option>
                                        <option value="BISCUIT">BISCUIT</option>
                                        <option value="CHOCOLATE">CHOCOLATE</option>
                                        <option value="GUM_AND_CANDY">GUM_AND_CANDY</option>
                                        <option value="CHEESE">CHEESE</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted mb-1.5">
                                        Country <span className="text-danger">*</span>
                                    </label>
                                    <select
                                        value={formData.country}
                                        onChange={(e) => handleInputChange('country', e.target.value)}
                                        className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
                                        required
                                    >
                                        <option value="">Select Country</option>
                                        <option value="United Kingdom">United Kingdom</option>
                                        <option value="Ireland">Ireland</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted mb-1.5">
                                        Launch Date
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.launchDate}
                                        onChange={(e) => handleInputChange('launchDate', e.target.value)}
                                        className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Product Classification */}
                        {fieldConfig && (
                            <>
                                <div className="bg-surface-2 p-5 rounded-xl">
                                    <div className="mb-4">
                                        <h3 className="text-base font-semibold text-ink">Product Classification</h3>
                                    </div>
                                    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
                                        {isFieldAvailable('pack_group') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Pack Group
                                                </label>
                                                <select
                                                    value={formData.packGroup}
                                                    onChange={(e) => handleInputChange('packGroup', e.target.value)}
                                                    disabled={!isFieldEnabled('pack_group')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('pack_group') ? 'Select Pack Group' : 'Not Available'}</option>
                                                    {isFieldEnabled('pack_group') && fieldConfig.pack_group.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {isFieldAvailable('product_range') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Product Range
                                                </label>
                                                <select
                                                    value={formData.productRange}
                                                    onChange={(e) => handleInputChange('productRange', e.target.value)}
                                                    disabled={!isFieldEnabled('product_range')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('product_range') ? 'Select Product Range' : 'Not Available'}</option>
                                                    {isFieldEnabled('product_range') && fieldConfig.product_range.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {isFieldAvailable('segment') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Segment
                                                </label>
                                                <select
                                                    value={formData.segment}
                                                    onChange={(e) => handleInputChange('segment', e.target.value)}
                                                    disabled={!isFieldEnabled('segment')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('segment') ? 'Select Segment' : 'Not Available'}</option>
                                                    {isFieldEnabled('segment') && fieldConfig.segment.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {isFieldAvailable('supersegment') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Super Segment
                                                </label>
                                                <select
                                                    value={formData.superSegment}
                                                    onChange={(e) => handleInputChange('superSegment', e.target.value)}
                                                    disabled={!isFieldEnabled('supersegment')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('supersegment') ? 'Select Super Segment' : 'Not Available'}</option>
                                                    {isFieldEnabled('supersegment') && fieldConfig.supersegment.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Product Specifications */}
                                <div className="bg-surface-2 p-5 rounded-xl">
                                    <div className="mb-4">
                                        <h3 className="text-base font-semibold text-ink">Product Specifications</h3>
                                    </div>
                                    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
                                        {isFieldAvailable('base_number_in_multipack') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Base Number in Multipack
                                                </label>
                                                <select
                                                    value={formData.baseNumberInMultipack}
                                                    onChange={(e) => handleInputChange('baseNumberInMultipack', e.target.value)}
                                                    disabled={!isFieldEnabled('base_number_in_multipack')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('base_number_in_multipack') ? 'Select Base Number in Multipack' : 'Not Available'}</option>
                                                    {isFieldEnabled('base_number_in_multipack') && fieldConfig.base_number_in_multipack.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {isFieldAvailable('flavour') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Flavor
                                                </label>
                                                <select
                                                    value={formData.flavor}
                                                    onChange={(e) => handleInputChange('flavor', e.target.value)}
                                                    disabled={!isFieldEnabled('flavour')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('flavour') ? 'Select Flavor' : 'Not Available'}</option>
                                                    {isFieldEnabled('flavour') && fieldConfig.flavour.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {isFieldAvailable('choco') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Chocolate Type
                                                </label>
                                                <select
                                                    value={formData.chocolateType}
                                                    onChange={(e) => handleInputChange('chocolateType', e.target.value)}
                                                    disabled={!isFieldEnabled('choco')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('choco') ? 'Select Chocolate Type' : 'Not Available'}</option>
                                                    {isFieldEnabled('choco') && fieldConfig.choco.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {isFieldAvailable('salty') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Salt Content
                                                </label>
                                                <select
                                                    value={formData.saltContent}
                                                    onChange={(e) => handleInputChange('saltContent', e.target.value)}
                                                    disabled={!isFieldEnabled('salty')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('salty') ? 'Select Salt Content' : 'Not Available'}</option>
                                                    {isFieldEnabled('salty') && fieldConfig.salty.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {isFieldAvailable('level_of_sugar') && (
                                            <div>
                                                <label className="block text-sm font-medium text-muted mb-1.5">
                                                    Level of Sugar
                                                </label>
                                                <select
                                                    value={formData.levelOfSugar}
                                                    onChange={(e) => handleInputChange('levelOfSugar', e.target.value)}
                                                    disabled={!isFieldEnabled('level_of_sugar')}
                                                    className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
                                                >
                                                    <option value="">{isFieldEnabled('level_of_sugar') ? 'Select Level of Sugar' : 'Not Available'}</option>
                                                    {isFieldEnabled('level_of_sugar') && fieldConfig.level_of_sugar.map(option => (
                                                        <option key={option} value={option}>{option}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Pricing and Weight */}
                                <div className="bg-surface-2 p-5 rounded-xl">
                                    <div className="mb-4">
                                        <h3 className="text-base font-semibold text-ink">Pricing and Weight</h3>
                                    </div>
                                    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-medium text-muted mb-1.5">
                                                Weight per Unit (ml)
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.weightPerUnit}
                                                onChange={(e) => handleInputChange('weightPerUnit', parseFloat(e.target.value) || 0)}
                                                placeholder="0"
                                                className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-muted mb-1.5">
                                                List Price per Unit (ml)
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.listPricePerUnit}
                                                onChange={(e) => handleInputChange('listPricePerUnit', parseFloat(e.target.value) || 0)}
                                                placeholder="0"
                                                className="input w-full focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="bg-surface px-6 py-4 flex items-center justify-end gap-3 border-t border-line">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NPDFormModal;
