import React, { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { Search, ArrowUpDown, ArrowUp, ArrowDown, Package, TrendingUp, Wallet, CalendarRange, Eye, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';
import { useChartTheme } from '../../theme/chartTheme';

interface NPDProduct {
    npd_id: string;
    product_name: string;
    category: string;
    creation_date: string;
    created_by: string;
    list_price_per_unit_mdlz: number;
    launch_date: string;
    total_forecast: number;
    monthly_forecasts: Array<{ month: string; value: number }>;
}

type SortField = 'product_name' | 'category' | 'creation_date' | 'created_by' | 'total_forecast';
type SortDirection = 'asc' | 'desc';

const ProductTable: React.FC = () => {
    const ct = useChartTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [sortField, setSortField] = useState<SortField>('creation_date');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
    const [products, setProducts] = useState<NPDProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const navigate = useNavigate();
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedNPDDetails, setSelectedNPDDetails] = useState<any>(null);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/api/npd/products/all`);
            const data = await response.json();
            
            if (data.success) {
                setProducts(data.products);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (npd_id: string) => {
        try {
            setLoadingDetails(true);
            setShowDetailsModal(true);
            const response = await fetch(`${API_BASE_URL}/api/npd/${npd_id}`);
            const data = await response.json();
            
            if (data.success) {
                setSelectedNPDDetails(data.data.input);
            }
        } catch (error) {
            console.error('Error fetching NPD details:', error);
        } finally {
            setLoadingDetails(false);
        }
    };

    const handleProductClick = async (npd_id: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/npd/${npd_id}`);
            const data = await response.json();
            
            if (data.success) {
                // Navigate to prediction dashboard with the data
                navigate('/npd/dashboard', { state: { npdData: [data.data] } });
            }
        } catch (error) {
            console.error('Error fetching NPD details:', error);
        }
    };

    const handleDeleteSelected = async () => {
        const selectedIds = Array.from(selectedRows);
        if (selectedIds.length === 0) return;
        
        if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} product(s)? This will also remove their predictions and similarity data.`)) {
            return;
        }
        
        try {
            setDeleting(true);
            const response = await fetch(`${API_BASE_URL}/api/npd/products/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ npd_ids: selectedIds })
            });
            const data = await response.json();
            
            if (data.success) {
                setProducts(products.filter(p => !selectedRows.has(p.npd_id)));
                setSelectedRows(new Set());
            } else {
                alert(`Failed to delete: ${data.error}`);
            }
        } catch (error) {
            console.error('Error deleting products:', error);
            alert('Failed to delete products');
        } finally {
            setDeleting(false);
        }
    };

    const handleViewPredictions = async () => {
        try {
            const selectedIds = Array.from(selectedRows);
            const npdDataPromises = selectedIds.map(id => 
                fetch(`${API_BASE_URL}/api/npd/${id}`).then(res => res.json())
            );
            
            const results = await Promise.all(npdDataPromises);
            const npdData = results
                .filter(r => r.success)
                .map(r => r.data);
            
            if (npdData.length > 0) {
                navigate('/npd/dashboard', { state: { npdData } });
            }
        } catch (error) {
            console.error('Error fetching selected NPD details:', error);
        }
    };

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            // Only select products on current page
            const newSelected = new Set(selectedRows);
            paginatedProducts.forEach(product => {
                if (newSelected.size < 6) {
                    newSelected.add(product.npd_id);
                }
            });
            setSelectedRows(newSelected);
        } else {
            // Deselect only products on current page
            const newSelected = new Set(selectedRows);
            paginatedProducts.forEach(product => {
                newSelected.delete(product.npd_id);
            });
            setSelectedRows(newSelected);
        }
    };

    const handleSelectRow = (id: string, checked: boolean) => {
        const newSelected = new Set(selectedRows);
        if (checked) {
            newSelected.add(id);
        } else {
            newSelected.delete(id);
        }
        setSelectedRows(newSelected);
    };

    // Reset to page 1 when search or sort changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, sortField, sortDirection]);

    const filteredAndSortedProducts = useMemo(() => {
        let result = [...products];

        // Filter by search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(product =>
                product.product_name.toLowerCase().includes(query) ||
                product.category.toLowerCase().includes(query) ||
                product.created_by.toLowerCase().includes(query)
            );
        }

        // Sort
        const getComparableValue = (product: NPDProduct) => {
            switch (sortField) {
                case 'creation_date':
                    return product.creation_date ? new Date(product.creation_date).getTime() : 0;
                case 'total_forecast':
                    return product.total_forecast ?? 0;
                case 'product_name':
                    return product.product_name?.toLowerCase() || '';
                case 'category':
                    return product.category?.toLowerCase() || '';
                case 'created_by':
                    return product.created_by?.toLowerCase() || '';
                default:
                    return '';
            }
        };

        result.sort((a, b) => {
            const aValue = getComparableValue(a);
            const bValue = getComparableValue(b);

            if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [products, searchQuery, sortField, sortDirection]);

    // Calculate pagination
    const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
    const paginatedProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredAndSortedProducts.slice(startIndex, endIndex);
    }, [filteredAndSortedProducts, currentPage, itemsPerPage]);

    const summaryStats = useMemo(() => {
        const totalProducts = products.length;
        const totalForecast = products.reduce((sum, product) => sum + (product.total_forecast || 0), 0);
        const averageListPrice = totalProducts
            ? products.reduce((sum, product) => sum + (product.list_price_per_unit_mdlz || 0), 0) / totalProducts
            : 0;
        const averageForecastHorizon = totalProducts
            ? Math.round(
                products.reduce((sum, product) => sum + (product.monthly_forecasts?.length || 0), 0) / totalProducts
              )
            : 0;

        return {
            totalProducts,
            totalForecast,
            averageListPrice,
            averageForecastHorizon
        };
    }, [products]);

    const categoryClassMap = useMemo(() => {
        const palette = [
            'bg-caramel/10 text-caramel border-caramel/20',
            'bg-mint/10 text-mint border-mint/20',
            'bg-gold/15 text-caramel border-gold/30',
            'bg-berry/10 text-berry border-berry/20',
            'bg-cocoa/10 text-ink border-cocoa/20',
            'bg-danger/10 text-danger border-danger/20',
            'bg-gold/10 text-ink border-gold/25',
            'bg-surface-2 text-muted border-line'
        ];

        const map = new Map<string, string>();
        let index = 0;

        products.forEach(product => {
            const key = product.category?.trim().toLowerCase();
            if (!key) return;
            if (!map.has(key)) {
                map.set(key, palette[index % palette.length]);
                index += 1;
            }
        });

        return map;
    }, [products]);

    const getCategoryClasses = (category: string) => {
        if (!category) return 'bg-surface-2 text-muted border-line';
        const key = category.trim().toLowerCase();
        return categoryClassMap.get(key) ?? 'bg-surface-2 text-muted border-line';
    };

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return <ArrowUpDown size={13}         className="text-muted/70" />;
                return sortDirection === 'asc' ? <ArrowUp size={13} className="text-caramel" /> : <ArrowDown size={13} className="text-caramel" />;
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-GB', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric' 
        });
    };

    const formatForecast = (value: number) => {
        if (!value) return '0';
        return value.toLocaleString(undefined, { maximumFractionDigits: 0 });
    };

    const formatCurrency = (value: number) => {
        const numericValue = Number.isFinite(value) ? value : 0;
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
            maximumFractionDigits: 2
        }).format(numericValue);
    };

    return (
        <div className="card overflow-hidden">
            {/* Compact Table Header with Search and Controls */}
            <div className="px-6 py-4 border-b border-line bg-surface-2/50">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="font-display text-xl font-semibold text-ink">Active Products</h2>
                            <p className="text-xs text-muted">Performance and forecasts overview</p>
                        </div>
                        {selectedRows.size > 0 && (
                            <div className="flex items-center gap-3">
                                <span className="chip bg-gold/15 text-caramel">
                                    {selectedRows.size} selected
                                </span>
                                <button
                                    onClick={handleViewPredictions}
                                    disabled={selectedRows.size > 6}
                                    className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold ${
                                        selectedRows.size > 6
                                            ? 'bg-surface-2 text-muted/70 rounded-xl cursor-not-allowed'
                                            : 'btn-primary'
                                    }`}
                                    title={selectedRows.size > 6 ? 'Maximum 6 products can be selected' : 'View predictions for selected products'}
                                >
                                    <Eye size={14} />
                                    View Predictions
                                </button>
                                <button
                                    onClick={handleDeleteSelected}
                                    disabled={deleting}
                                    className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-danger text-white rounded-xl shadow-card transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                                    title="Delete selected products"
                                >
                                    <Trash2 size={14} />
                                    {deleting ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="relative w-full max-w-xs">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2                         text-muted/70 pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                                                    className="input w-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-caramel/40 focus:border-caramel transition"
                        />
                    </div>
                </div>

                {/* Stats Cards - Horizontal Layout */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-4">
                    <div className="flex items-center gap-3 rounded-xl border border-caramel/20 bg-caramel/10 px-3 py-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-caramel/15 text-caramel">
                            <Package size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Active Products</p>
                            <p className="text-base font-bold text-ink">{summaryStats.totalProducts}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-berry/20 bg-berry/10 px-3 py-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-berry/15 text-berry">
                            <TrendingUp size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Total Forecast</p>
                            <p className="text-base font-bold text-ink">{formatForecast(summaryStats.totalForecast)} kg</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-gold/25 bg-gold/10 px-3 py-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/15 text-caramel">
                            <Wallet size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Avg List Price</p>
                            <p className="text-base font-bold text-ink">{formatCurrency(summaryStats.averageListPrice)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-mint/20 bg-mint/10 px-3 py-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-mint/15 text-mint">
                            <CalendarRange size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Avg Horizon</p>
                            <p className="text-base font-bold text-ink">
                                {summaryStats.averageForecastHorizon ? `~${summaryStats.averageForecastHorizon} mo` : '—'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto px-6">
                <table className="w-full border-collapse min-w-[1000px] text-sm">
                    <thead className="bg-surface/90 backdrop-blur-sm">
                        <tr className="border-b border-line group">
                            <th className="p-4 text-left w-14">
                                <input
                                    type="checkbox"
                                    checked={selectedRows.size === filteredAndSortedProducts.length && filteredAndSortedProducts.length > 0}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                    className="w-4 h-4 accent-caramel bg-surface border-line rounded focus:ring-caramel/40 cursor-pointer opacity-10 group-hover:opacity-100 transition-opacity duration-200"
                                />
                            </th>
                            <th className="p-4 text-center w-12">
                                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">View</span>
                            </th>
                            <th onClick={() => handleSort('product_name')} className="p-4 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted cursor-pointer transition-colors select-none hover:text-ink">
                                <div className="flex items-center gap-2">Product Name <SortIcon field="product_name" /></div>
                            </th>
                            <th onClick={() => handleSort('category')} className="p-4 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted cursor-pointer transition-colors select-none hover:text-ink">
                                <div className="flex items-center gap-2">Category <SortIcon field="category" /></div>
                            </th>
                            <th onClick={() => handleSort('creation_date')} className="p-4 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted cursor-pointer transition-colors select-none hover:text-ink">
                                <div className="flex items-center gap-2">Created Date <SortIcon field="creation_date" /></div>
                            </th>
                            <th onClick={() => handleSort('created_by')} className="p-4 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted cursor-pointer transition-colors select-none hover:text-ink">
                                <div className="flex items-center gap-2">Created By <SortIcon field="created_by" /></div>
                            </th>
                            <th onClick={() => handleSort('total_forecast')} className="p-4 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted cursor-pointer transition-colors select-none hover:text-ink">
                                <div className="flex items-center justify-center gap-2">Total Forecast (kg) <SortIcon field="total_forecast" /></div>
                            </th>
                            <th className="p-4 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Monthly Trend</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={8} className="p-10 text-center text-sm text-muted">
                                    Loading products...
                                </td>
                            </tr>
                        ) : filteredAndSortedProducts.length > 0 ? (
                            paginatedProducts.map((product, index) => {
                                const isSelected = selectedRows.has(product.npd_id);
                                const hasForecastData = product.monthly_forecasts && product.monthly_forecasts.length > 0;
                                const chartId = `forecast-gradient-${product.npd_id}`;
                                const chartData = hasForecastData ? product.monthly_forecasts : [];
                                return (
                                    <tr
                                        key={product.npd_id}
                                        className={`
                                            group border-b transition-all duration-200
                                            ${isSelected 
                                                ? 'bg-gold/10 border-gold/40 shadow-sm ring-2 ring-gold/30 hover:bg-gold/15' 
                                                : 'border-line/70 hover:bg-surface-2'
                                            }
                                            ${!isSelected && index % 2 === 0 ? 'bg-surface' : !isSelected ? 'bg-surface-2/60' : ''}
                                        `}
                                    >
                                        <td className="p-4">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={(e) => handleSelectRow(product.npd_id, e.target.checked)}
                                                className={`
                                                    w-4 h-4 accent-caramel bg-surface border-line rounded focus:ring-caramel/40 cursor-pointer transition-all duration-200
                                                    ${isSelected ? 'opacity-100 scale-110' : 'opacity-10 group-hover:opacity-100'}
                                                `}
                                            />
                                        </td>
                                        <td className="p-4 text-center">
                                            <button
                                                onClick={() => handleViewDetails(product.npd_id)}
                                                className="opacity-10 hover:opacity-100 transition-opacity duration-200 text-caramel hover:text-ink p-1.5 rounded-lg hover:bg-gold/10"
                                                title="View input details"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                        <td className="p-4 text-sm font-semibold text-ink">
                                            <span
                                                onClick={() => handleProductClick(product.npd_id)}
                                                className="cursor-pointer hover:text-caramel transition-colors duration-200 border-b-2 border-transparent hover:border-caramel"
                                                title="Click to view prediction details"
                                            >
                                                {product.product_name}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-muted">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getCategoryClasses(product.category)}`}
                                            >
                                                {product.category || 'Uncategorised'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-muted">{formatDate(product.creation_date)}</td>
                                        <td className="p-4 text-sm text-muted">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-muted">
                                                {product.created_by}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-center text-ink">
                                            <span className="font-semibold text-ink">
                                                {formatForecast(product.total_forecast)}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center justify-center">
                                                {hasForecastData ? (
                                                    <div className="w-[160px] h-[50px]">
                                                        <ResponsiveContainer width="100%" height="100%">
                                                            <AreaChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                                                                <defs>
                                                                    <linearGradient id={chartId} x1="0" y1="0" x2="0" y2="1">
                                                                        <stop offset="0%" stopColor={ct.primary} stopOpacity={0.35} />
                                                                        <stop offset="100%" stopColor={ct.secondary} stopOpacity={0.05} />
                                                                    </linearGradient>
                                                                </defs>
                                                                <Area
                                                                    type="monotone"
                                                                    dataKey="value"
                                                                    stroke={ct.primary}
                                                                    strokeWidth={2.5}
                                                                    strokeLinecap="round"
                                                                    fill={`url(#${chartId})`}
                                                                    isAnimationActive={false}
                                                                />
                                                            </AreaChart>
                                                        </ResponsiveContainer>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted/70">No data</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={7} className="p-12 text-center text-sm text-muted/70">
                                    No products match the current filters
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {filteredAndSortedProducts.length > itemsPerPage && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-line bg-surface-2/50">
                    <div className="text-sm text-muted">
                        Showing <span className="font-semibold text-ink">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                        <span className="font-semibold text-ink">
                            {Math.min(currentPage * itemsPerPage, filteredAndSortedProducts.length)}
                        </span>{' '}
                        of <span className="font-semibold text-ink">{filteredAndSortedProducts.length}</span> products
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 ${
                                currentPage === 1
                                    ? 'bg-surface-2 text-muted/70 border-line cursor-not-allowed'
                                    : 'bg-surface text-ink border-line hover:bg-gold/10 hover:border-caramel hover:text-caramel'
                            }`}
                        >
                            Previous
                        </button>
                        
                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                                // Show first page, last page, current page, and pages around current
                                const showPage = 
                                    page === 1 || 
                                    page === totalPages || 
                                    (page >= currentPage - 1 && page <= currentPage + 1);
                                
                                const showEllipsis = 
                                    (page === currentPage - 2 && currentPage > 3) ||
                                    (page === currentPage + 2 && currentPage < totalPages - 2);

                                if (showEllipsis) {
                                    return (
                                        <span key={page} className="px-2 text-muted/70">
                                            ...
                                        </span>
                                    );
                                }

                                if (!showPage) return null;

                                return (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`min-w-[40px] h-[40px] rounded-xl text-sm font-medium transition-all duration-200 ${
                                            currentPage === page
                                                ? 'bg-gold-glow text-[#2B1A12] shadow-glow'
                                                : 'bg-surface text-ink border border-line hover:bg-gold/10 hover:border-caramel hover:text-caramel'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                );
                            })}
                        </div>
                        
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 ${
                                currentPage === totalPages
                                    ? 'bg-surface-2 text-muted/70 border-line cursor-not-allowed'
                                    : 'bg-surface text-ink border-line hover:bg-gold/10 hover:border-caramel hover:text-caramel'
                            }`}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* NPD Details Modal */}
            {showDetailsModal && (
                <div className="fixed inset-0 bg-[#1A0F0A]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowDetailsModal(false)}>
                    <div className="card shadow-lift max-w-3xl w-full max-h-[85vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="bg-surface-2 px-6 py-4 border-b border-line flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gold-glow rounded-xl">
                                    <Eye className="w-5 h-5 text-[#2B1A12]" />
                                </div>
                                <div>
                                    <h2 className="font-display text-xl font-bold text-ink">NPD Input Details</h2>
                                    <p className="text-sm text-muted">Product information as entered</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowDetailsModal(false)}
                                className="p-2 hover:bg-gold/10 rounded-lg transition-colors text-muted hover:text-ink"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-y-auto max-h-[calc(85vh-80px)]">
                            {loadingDetails ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="text-center">
                                        <div className="w-12 h-12 border-4 border-gold/30 border-t-caramel rounded-full animate-spin mx-auto mb-3"></div>
                                        <p className="text-muted">Loading details...</p>
                                    </div>
                                </div>
                            ) : selectedNPDDetails ? (
                                <div className="space-y-6">
                                    {/* Basic Information */}
                                    <div className="bg-surface-2 rounded-xl p-5 border border-line">
                                        <h3 className="text-sm font-bold text-ink uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <div className="w-1 h-4 bg-caramel rounded"></div>
                                            Basic Information
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <DetailItem label="Product Name" value={selectedNPDDetails.product_name} />
                                            <DetailItem label="Category" value={selectedNPDDetails.category} />
                                            <DetailItem label="Country" value={selectedNPDDetails.country} />
                                            <DetailItem label="Created By" value={selectedNPDDetails.created_by} />
                                            <DetailItem label="Creation Date" value={new Date(selectedNPDDetails.creation_date).toLocaleDateString()} />
                                            <DetailItem label="Launch Date" value={selectedNPDDetails.launch_date ? new Date(selectedNPDDetails.launch_date).toLocaleDateString() : 'Not set'} />
                                        </div>
                                    </div>

                                    {/* Product Attributes */}
                                    <div className="bg-gold/10 rounded-xl p-5 border border-gold/25">
                                        <h3 className="text-sm font-bold text-ink uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <div className="w-1 h-4 bg-gold rounded"></div>
                                            Product Attributes
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <DetailItem label="Product Range" value={selectedNPDDetails.product_range} />
                                            <DetailItem label="Segment" value={selectedNPDDetails.segment} />
                                            <DetailItem label="Super Segment" value={selectedNPDDetails.supersegment} />
                                            <DetailItem label="Flavour" value={selectedNPDDetails.flavour} />
                                            <DetailItem label="Chocolate Type" value={selectedNPDDetails.choco} />
                                            <DetailItem label="Salty" value={selectedNPDDetails.salty} />
                                            <DetailItem label="Sugar Level" value={selectedNPDDetails.level_of_sugar} />
                                            <DetailItem label="Pack Group" value={selectedNPDDetails.pack_group} />
                                            <DetailItem label="Base Number in Multipack" value={selectedNPDDetails.base_number_in_multipack} />
                                        </div>
                                    </div>

                                    {/* Pricing & Specifications */}
                                    <div className="bg-berry/10 rounded-xl p-5 border border-berry/20">
                                        <h3 className="text-sm font-bold text-ink uppercase tracking-wider mb-4 flex items-center gap-2">
                                            <div className="w-1 h-4 bg-berry rounded"></div>
                                            Pricing & Specifications
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <DetailItem label="Weight per Unit" value={selectedNPDDetails.weight_per_unit_mdlz ? `${selectedNPDDetails.weight_per_unit_mdlz} g` : 'Not specified'} />
                                            <DetailItem label="List Price per Unit" value={selectedNPDDetails.list_price_per_unit_mdlz ? `£${selectedNPDDetails.list_price_per_unit_mdlz.toFixed(2)}` : 'Not specified'} />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-12 text-muted">
                                    No details available
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper component for detail items
const DetailItem: React.FC<{ label: string; value: any }> = ({ label, value }) => (
    <div>
        <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">{label}</p>
        <p className="text-sm font-medium text-ink">{value || <span className="text-muted/70 italic">Not specified</span>}</p>
    </div>
);

export default ProductTable;