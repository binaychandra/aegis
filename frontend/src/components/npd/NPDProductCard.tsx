import React from 'react';
import {
    Copy,
    Edit2,
    Trash2,
    Candy,
    CupSoda,
    IceCream,
    Layers,
    Sparkles,
    Globe2
} from 'lucide-react';
import { NPDProduct } from '../../pages/NPDFormPage';

interface NPDProductCardProps {
    product: NPDProduct;
    onEdit: (product: NPDProduct) => void;
    onDelete: (id: string) => void;
    onDuplicate: (product: NPDProduct) => void;
}

const infoRows: Array<{ label: string; accessor: (product: NPDProduct) => string | undefined }> = [
    { label: 'Product Range', accessor: (product) => product.productRange },
    { label: 'Segment', accessor: (product) => product.segment },
    { label: 'Launch Date', accessor: (product) => product.launchDate }
];

const categoryBadges: Record<string, { label: string; icon: React.ReactNode; bg: string; text: string; cardBg: string; cardBorder: string }> = {
    chocolate: {
        label: 'Chocolate',
        icon: <IceCream size={14} className="h-3.5 w-3.5" />,
        bg: 'bg-caramel/15',
        text: 'text-caramel',
        cardBg: 'bg-gradient-to-br from-caramel/15 via-gold/5 to-surface',
        cardBorder: 'border-caramel/30'
    },
    biscuit: {
        label: 'Biscuit',
        icon: <Layers size={14} className="h-3.5 w-3.5" />,
        bg: 'bg-gold/15',
        text: 'text-caramel',
        cardBg: 'bg-gradient-to-br from-gold/15 via-gold/5 to-surface',
        cardBorder: 'border-gold/30'
    },
    cheese: {
        label: 'Cheese',
        icon: <Layers size={14} className="h-3.5 w-3.5" />,
        bg: 'bg-mint/15',
        text: 'text-mint',
        cardBg: 'bg-gradient-to-br from-mint/10 via-mint/5 to-surface',
        cardBorder: 'border-mint/30'
    },
    gum_and_candy: {
        label: 'Gum & Candy',
        icon: <Candy size={14} className="h-3.5 w-3.5" />,
        bg: 'bg-berry/15',
        text: 'text-berry',
        cardBg: 'bg-gradient-to-br from-berry/10 via-berry/5 to-surface',
        cardBorder: 'border-berry/30'
    },
    beverage: {
        label: 'Beverage',
        icon: <CupSoda size={14} className="h-3.5 w-3.5" />,
        bg: 'bg-cocoa/15',
        text: 'text-ink',
        cardBg: 'bg-gradient-to-br from-cocoa/10 via-surface-2 to-surface',
        cardBorder: 'border-cocoa/25'
    },
    default: {
        label: 'Category',
        icon: <Sparkles size={14} className="h-3.5 w-3.5" />,
        bg: 'bg-surface-2',
        text: 'text-muted',
        cardBg: 'bg-surface',
        cardBorder: 'border-line'
    }
};

const NPDProductCard: React.FC<NPDProductCardProps> = ({
    product,
    onEdit,
    onDelete,
    onDuplicate
}) => {
    const title = product.productName || 'Unnamed Product';
    const normalizedCategory = (product.category || '')
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
    const badgeTheme = categoryBadges[normalizedCategory] || categoryBadges.default;
    const subtitle = product.category || badgeTheme.label;

    return (
        <div className={`flex w-full max-w-sm flex-col rounded-2xl border ${badgeTheme.cardBorder} ${badgeTheme.cardBg} p-5 shadow-card transition-all duration-200 hover:-translate-y-[1px] hover:shadow-lift`}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
                </div>
                <div className="flex items-center gap-2 text-lg">
                    <button
                        onClick={() => onDuplicate(product)}
                        className="text-mint transition-colors duration-150 hover:opacity-80"
                        title="Duplicate"
                    >
                        <Copy size={18} />
                    </button>
                    <button
                        onClick={() => onEdit(product)}
                        className="text-caramel transition-colors duration-150 hover:opacity-80"
                        title="Edit"
                    >
                        <Edit2 size={18} />
                    </button>
                    <button
                        onClick={() => onDelete(product.id)}
                        className="text-danger transition-colors duration-150 hover:opacity-80"
                        title="Delete"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            <div className="mt-3 h-[1px] w-full bg-gradient-to-r from-transparent via-line to-transparent" />

            <div className="mt-3 space-y-2 text-sm text-muted">
                {infoRows.map(({ label, accessor }) => {
                    const value = accessor(product)?.trim();
                    return (
                        <div key={label} className="flex items-center justify-between gap-4">
                            <span className="font-medium">{label}:</span>
                            <span className="text-ink">{value && value.length > 0 ? value : '-'}</span>
                        </div>
                    );
                })}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${badgeTheme.bg} ${badgeTheme.text}`}>
                    {badgeTheme.icon}
                    <span>{subtitle}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-caramel">
                    <Globe2 size={14} className="h-3.5 w-3.5" />
                    <span>{product.country && product.country.trim().length > 0 ? product.country : 'No Country'}</span>
                </span>
            </div>
        </div>
    );
};

export default NPDProductCard;
