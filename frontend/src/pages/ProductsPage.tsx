import React, { useState } from 'react';
import { Search, Package, ThumbsUp, ThumbsDown } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';

interface ProductAttributes {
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

interface Review {
    id: string;
    customerName: string;
    comment: string;
    date: string;
    sentiment: 'positive' | 'negative';
}

interface ProductDetails {
    code: string;
    name: string;
    region: 'EUBI' | 'EUCO';
    imageUrl: string;
    description: string;
    category: string;
    attributes: ProductAttributes;
    reviews: Review[];
}

// Mondelez product database
const productsDatabase: Record<string, ProductDetails> = {
    'MDLZ001': {
        code: 'MDLZ001',
        name: 'Cadbury Dairy Milk Multipack',
        region: 'EUBI',
        category: 'Chocolate Bars',
        imageUrl: 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=600&auto=format&fit=crop',
        description: 'Premium chocolate multipack from Cadbury range, perfect for sharing and everyday enjoyment. Smooth milk chocolate made with a glass and a half of fresh milk.',
        attributes: {
            base_number_in_multipack: ['6 PACK'],
            choco: ['MILK'],
            flavour: ['CHOCOLATE'],
            level_of_sugar: [],
            pack_group: [],
            product_range: ['CADBURY'],
            salty: ['NO'],
            segment: [],
            supersegment: ['STANDARD']
        },
        reviews: [
            { id: '1', customerName: 'Sarah M.', comment: 'Absolutely delicious! The perfect smooth milk chocolate that melts in your mouth.', date: '2024-11-20', sentiment: 'positive' },
            { id: '2', customerName: 'James T.', comment: 'Great value for money and the whole family loves it.', date: '2024-11-15', sentiment: 'positive' },
            { id: '3', customerName: 'Emily R.', comment: 'Packaging could be better, some bars arrived slightly melted.', date: '2024-11-10', sentiment: 'negative' },
            { id: '4', customerName: 'David K.', comment: 'Too sweet for my taste, prefer dark chocolate.', date: '2024-11-05', sentiment: 'negative' },
        ]
    },
    'MDLZ002': {
        code: 'MDLZ002',
        name: 'Oreo Original Biscuits',
        region: 'EUBI',
        category: 'Biscuits',
        imageUrl: '/assets/oreo.webp?w=600&auto=format&fit=crop',
        description: 'Classic Oreo sandwich cookies with smooth vanilla cream filling. The world\'s favorite cookie with a perfect balance of chocolatey biscuit and sweet cream.',
        attributes: {
            base_number_in_multipack: ['SINGLE'],
            choco: ['DARK'],
            flavour: ['CHOCOLATE', 'VANILLA'],
            level_of_sugar: [],
            pack_group: [],
            product_range: ['OREO'],
            salty: ['NO'],
            segment: [],
            supersegment: ['STANDARD']
        },
        reviews: [
            { id: '1', customerName: 'Lisa W.', comment: 'Classic taste that never disappoints. Perfect with milk!', date: '2024-11-22', sentiment: 'positive' },
            { id: '2', customerName: 'Michael P.', comment: 'Best cookies ever! Great for dunking or twisting.', date: '2024-11-18', sentiment: 'positive' },
            { id: '3', customerName: 'Anna S.', comment: 'A bit too sweet for me, but kids love them.', date: '2024-11-12', sentiment: 'negative' },
            { id: '4', customerName: 'Robert L.', comment: 'Cookies sometimes arrive broken in the package.', date: '2024-11-08', sentiment: 'negative' },
        ]
    },
    'MDLZ003': {
        code: 'MDLZ003',
        name: 'Cadbury Heroes Selection',
        region: 'EUCO',
        category: 'Chocolate Assortment',
        imageUrl: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=600&auto=format&fit=crop',
        description: 'Assorted chocolates selection box featuring favorite Cadbury miniatures. Perfect for gifting or sharing with loved ones during special occasions.',
        attributes: {
            base_number_in_multipack: ['15 PACK'],
            choco: ['MILK', 'DARK'],
            flavour: ['CHOCOLATE', 'CARAMEL', 'FRUIT_NUTS'],
            level_of_sugar: ['STANDARD'],
            pack_group: ['SELECTION PACK'],
            product_range: ['CADBURY HEROES'],
            salty: ['NO'],
            segment: ['GIFT TO SHARE'],
            supersegment: ['GIVING']
        },
        reviews: [
            { id: '1', customerName: 'Jennifer H.', comment: 'Perfect for gifting! Great variety and everyone loves the selection.', date: '2024-11-25', sentiment: 'positive' },
            { id: '2', customerName: 'Thomas B.', comment: 'Excellent quality chocolates, beautifully packaged.', date: '2024-11-19', sentiment: 'positive' },
            { id: '3', customerName: 'Sophie C.', comment: 'Wish there were more of my favorite flavors in the mix.', date: '2024-11-14', sentiment: 'negative' },
            { id: '4', customerName: 'Mark D.', comment: 'Price is a bit high for the quantity provided.', date: '2024-11-09', sentiment: 'negative' },
        ]
    },
};

const ProductsPage: React.FC = () => {
    const [searchCode, setSearchCode] = useState('MDLZ001');
    const [selectedProduct, setSelectedProduct] = useState<ProductDetails | null>(productsDatabase['MDLZ001']);
    const [searchAttempted, setSearchAttempted] = useState(true);

    const handleSearch = () => {
        const product = productsDatabase[searchCode.toUpperCase()];
        setSelectedProduct(product || null);
        setSearchAttempted(true);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const renderAttributeSection = (label: string, values: string[]) => {
        if (values.length === 0) return null;
        return (
            <div className="mb-4 pb-4 border-b border-line">
                <h3 className="text-xs font-semibold text-muted mb-2 uppercase tracking-wider">{label}</h3>
                <div className="flex flex-wrap gap-1.5">
                    {values.map((value, idx) => (
                        <span
                            key={idx}
                            className="px-2.5 py-1 bg-gold/10 text-ink rounded-md text-xs border border-line"
                        >
                            {value}
                        </span>
                    ))}
                </div>
            </div>
        );
    };

    const positiveReviews = selectedProduct?.reviews.filter(r => r.sentiment === 'positive') || [];
    const negativeReviews = selectedProduct?.reviews.filter(r => r.sentiment === 'negative') || [];

    return (
        <div className="flex-1 overflow-y-auto bg-canvas h-full w-full">
            {/* Header */}
            <PageHeader
                eyebrow="Catalogue"
                title="Products"
                description="Comprehensive insights & customer sentiment analysis for Mondelez products"
                icon={Package}
                status={{ label: '246 Products', tone: 'gold' }}
            >
                {/* Search Box */}
                <div className="flex gap-2 items-center">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted/70" size={16} />
                        <input
                            type="text"
                            placeholder="Search product code..."
                            value={searchCode}
                            onChange={(e) => setSearchCode(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="input w-full pl-9 pr-3 py-2.5 text-sm"
                        />
                    </div>
                    <button
                        onClick={handleSearch}
                        className="btn-primary px-5 py-2.5 text-sm"
                    >
                        Search
                    </button>
                </div>
            </PageHeader>

            <div className="max-w-[1200px] mx-auto py-8 px-12">

                {/* Product Display Section */}
                <div>
                    {/* Product Display or Empty State */}
                    {!selectedProduct && !searchAttempted && (
                        <div className="py-20 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 bg-surface-2 rounded-full flex items-center justify-center">
                                <Package size={32} className="text-muted/70" />
                            </div>
                            <h3 className="font-display text-xl font-semibold text-ink mb-1">No Product Selected</h3>
                            <p className="text-muted text-sm">Enter a product code above to view details</p>
                        </div>
                    )}

                    {!selectedProduct && searchAttempted && (
                        <div className="py-20 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 bg-danger/10 rounded-full flex items-center justify-center">
                                <Search size={32} className="text-danger" />
                            </div>
                            <h3 className="font-display text-xl font-semibold text-ink mb-1">Product Not Found</h3>
                            <p className="text-muted text-sm">Product code "{searchCode}" does not exist</p>
                        </div>
                    )}

                    {selectedProduct && (
                        <div>
                            {/* Product Header Section */}
                            <div className="mb-8">
                                {/* Product Title */}
                                <h1 className="font-display text-3xl font-semibold text-ink mb-4">
                                    {selectedProduct.name}
                                </h1>

                                {/* Region, Code & Category */}
                                <div className="flex items-center gap-3 mb-4">
                                    <span className="chip bg-cocoa/15 text-ink rounded-md">
                                        {selectedProduct.region}
                                    </span>
                                    <span className="chip bg-gold/15 text-caramel rounded-md">
                                        {selectedProduct.code}
                                    </span>
                                    <span className="text-sm text-muted">
                                        {selectedProduct.category}
                                    </span>
                                </div>

                                {/* Product Description */}
                                <p className="text-muted text-sm leading-relaxed max-w-4xl">
                                    {selectedProduct.description}
                                </p>
                            </div>

                            {/* Product Image & Specifications Section */}
                            <div className="grid grid-cols-2 gap-10 mb-10">
                                {/* Left - Product Image */}
                                <div className="card p-8 flex items-center justify-center">
                                    <img
                                        src={selectedProduct.imageUrl}
                                        alt={selectedProduct.name}
                                        className="w-full h-auto object-contain max-h-[400px]"
                                    />
                                </div>

                                {/* Right - Product Specifications in Two Columns */}
                                <div>
                                    <h2 className="font-display text-lg font-semibold text-ink mb-4 pb-3 border-b border-line">
                                        Product Specifications
                                    </h2>
                                    <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                                        {renderAttributeSection('Product Range', selectedProduct.attributes.product_range)}
                                        {renderAttributeSection('Multipack', selectedProduct.attributes.base_number_in_multipack)}
                                        {renderAttributeSection('Chocolate Type', selectedProduct.attributes.choco)}
                                        {renderAttributeSection('Flavour', selectedProduct.attributes.flavour)}
                                        {renderAttributeSection('Sugar Level', selectedProduct.attributes.level_of_sugar)}
                                        {renderAttributeSection('Salty', selectedProduct.attributes.salty)}
                                        {renderAttributeSection('Pack Group', selectedProduct.attributes.pack_group)}
                                        {renderAttributeSection('Segment', selectedProduct.attributes.segment)}
                                        {renderAttributeSection('Super Segment', selectedProduct.attributes.supersegment)}
                                    </div>
                                </div>
                            </div>

                            {/* Customer Reviews Section */}
                            <div className="pt-10 border-t-2 border-line mt-4">
                                <h2 className="font-display text-xl font-semibold text-ink mb-6">Customer Reviews</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Positive Reviews */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <ThumbsUp size={20} className="text-mint" />
                                            <h3 className="text-lg font-semibold text-ink">Positive Feedback</h3>
                                        </div>
                                        <div className="space-y-4">
                                            {positiveReviews.map((review) => (
                                                <div key={review.id} className="bg-mint/10 border border-mint/20 rounded-lg p-4">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <span className="font-semibold text-ink text-sm">{review.customerName}</span>
                                                        <span className="text-xs text-muted">{review.date}</span>
                                                    </div>
                                                    <p className="text-ink text-sm leading-relaxed">{review.comment}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Negative Reviews */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <ThumbsDown size={20} className="text-danger" />
                                            <h3 className="text-lg font-semibold text-ink">Constructive Feedback</h3>
                                        </div>
                                        <div className="space-y-4">
                                            {negativeReviews.map((review) => (
                                                <div key={review.id} className="bg-danger/10 border border-danger/20 rounded-lg p-4">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <span className="font-semibold text-ink text-sm">{review.customerName}</span>
                                                        <span className="text-xs text-muted">{review.date}</span>
                                                    </div>
                                                    <p className="text-ink text-sm leading-relaxed">{review.comment}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductsPage;
