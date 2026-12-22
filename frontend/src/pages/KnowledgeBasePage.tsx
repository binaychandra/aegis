import React, { useState, useEffect } from 'react';
import { Upload, Search, FileText, BookOpen, Layers, Presentation, Link as LinkIcon, ChevronDown, CheckCircle, Clock, XCircle, Pause, Trash2, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../config/api';
import PageHeader from '../components/ui/PageHeader';
import { CocoaBean } from '../components/ui/Motifs';

// Document type definition
interface Document {
    id: string;
    name: string;
    type: 'pdf' | 'docx' | 'ppt' | 'txt' | 'md' | 'link';
    size: number;
    uploadedAt: string;
    uploadedBy: string;
    status: 'indexed' | 'processing' | 'failed' | 'queued';
    description?: string;
    indexProgress?: number;
    indexedAt?: string;
    chunksCount?: number;
    url?: string;
    viewUrl?: string;
    errorMessage?: string;
}

type FileTypeTab = 'all' | 'pdf' | 'docx' | 'ppt' | 'link';

const KnowledgeBasePage: React.FC = () => {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [listError, setListError] = useState(false);
    const [selectedTab, setSelectedTab] = useState<FileTypeTab>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileDescription, setFileDescription] = useState('');
    const [webLink, setWebLink] = useState('');
    const [uploadProgress, setUploadProgress] = useState<{
        isUploading: boolean;
        status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
        message: string;
        chunksCount?: number;
        totalDocuments?: number;
        fileSize?: number;
    }>({
        isUploading: false,
        status: 'idle',
        message: ''
    });
    const [selectedCollection, setSelectedCollection] = useState('documents');
    const [deletingDocs, setDeletingDocs] = useState<Set<string>>(new Set());

    // Fetch documents from database on component load
    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/documents`);
            if (!response.ok) throw new Error("Document list unavailable");
            const data = await response.json();
            if (data.success && data.documents) {
                // Transform database documents to match frontend format
                const transformedDocs: Document[] = data.documents.map((doc: any) => ({
                    id: doc.id.toString(),
                    name: doc.filename,
                    type: doc.file_type === 'url' ? 'link' :
                          doc.file_type === 'pdf' ? 'pdf' :
                          doc.file_type === 'docx' ? 'docx' :
                          doc.file_type === 'pptx' ? 'ppt' : 'txt',
                    size: doc.file_size || 0,
                    uploadedAt: doc.indexed_at,
                    uploadedBy: 'User',
                    status: doc.status as 'indexed' | 'processing' | 'failed' | 'queued',
                    description: doc.description || '',
                    chunksCount: doc.chunks_count,
                    indexedAt: doc.indexed_at,
                    url: doc.file_type === 'url' ? doc.filename : undefined,
                    viewUrl: doc.view_url?.startsWith('/uploads/') ? `${API_BASE_URL}${doc.view_url}` : doc.view_url
                }));
                setDocuments(transformedDocs);
                setListError(false);
            }
        } catch (error) {
            setListError(true);
            console.error('Failed to fetch documents:', error);
        }
    };

    const handleViewDocument = (doc: Document) => {
        if (doc.viewUrl) {
            window.open(doc.viewUrl, '_blank');
        }
    };

    // Delete document
    const handleDelete = async (docId: string) => {
        try {
            // Add to deleting state for animation
            setDeletingDocs(prev => new Set(prev).add(docId));

            const response = await fetch(`${API_BASE_URL}/api/documents/${docId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete document');
            }

            // Wait for animation to complete
            setTimeout(() => {
                setDocuments(documents.filter(d => d.id !== docId));
                setDeletingDocs(prev => {
                    const next = new Set(prev);
                    next.delete(docId);
                    return next;
                });
                const newSelected = new Set(selectedDocs);
                newSelected.delete(docId);
                setSelectedDocs(newSelected);
            }, 300);
        } catch (error) {
            console.error('Error deleting document:', error);
            setDeletingDocs(prev => {
                const next = new Set(prev);
                next.delete(docId);
                return next;
            });
            alert('Failed to delete document');
        }
    };

    // Handle file selection
    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    // Handle file drop
    const handleFileDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files?.[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    // Reset upload modal
    const resetUploadModal = () => {
        setSelectedFile(null);
        setFileDescription('');
        setWebLink('');
        setSelectedCollection('documents');
        setUploadProgress({
            isUploading: false,
            status: 'idle',
            message: ''
        });
        setUploadModalOpen(false);
    };

    // Handle upload (real API integration)
    const handleUpload = async () => {
        if (!selectedFile && !webLink) return;

        setUploadProgress({
            isUploading: true,
            status: 'uploading',
            message: selectedFile ? 'Uploading file...' : 'Fetching URL content...'
        });

        try {
            let response;
            let result;

            if (selectedFile) {
                // Upload file
                const formData = new FormData();
                formData.append('file', selectedFile);
                formData.append('collection', selectedCollection);
                if (fileDescription) {
                    formData.append('description', fileDescription);
                }

                response = await fetch(`${API_BASE_URL}/api/rag/upload`, {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) {
                    const body = await response.json().catch(() => null);
                    throw new Error(typeof body?.detail === 'string' ? body.detail : 'Failed to upload file');
                }

                result = await response.json();

                setUploadProgress({
                    isUploading: false,
                    status: 'success',
                    message: result.message || 'File uploaded successfully!',
                    chunksCount: result.chunks_count,
                    totalDocuments: result.total_documents,
                    fileSize: selectedFile.size
                });

                // Refresh documents from database
                await fetchDocuments();

            } else if (webLink) {
                // Upload URL
                response = await fetch(`${API_BASE_URL}/api/rag/upload/url`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        url: webLink,
                        collection: selectedCollection,
                        description: fileDescription
                    })
                });

                if (!response.ok) {
                    const body = await response.json().catch(() => null);
                    throw new Error(typeof body?.detail === 'string' ? body.detail : 'Failed to process URL');
                }

                result = await response.json();

                setUploadProgress({
                    isUploading: false,
                    status: 'success',
                    message: result.message || 'URL content indexed successfully!',
                    chunksCount: result.chunks_count,
                    totalDocuments: result.total_documents
                });
                
                // Refresh documents from database
                await fetchDocuments();
            }

            // Auto-close modal after 2 seconds on success
            setTimeout(() => {
                resetUploadModal();
            }, 2000);

        } catch (error) {
            console.error('Upload error:', error);
            setUploadProgress({
                isUploading: false,
                status: 'error',
                message: error instanceof Error ? error.message : 'Failed to upload. Please try again.'
            });
        }
    };

    // Filter documents by tab and search
    const filteredDocuments = documents.filter(doc => {
        const matchesTab = selectedTab === 'all' || doc.type === selectedTab;
        const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTab && matchesSearch;
    });

    // Get counts for each tab
    const tabCounts = {
        all: documents.length,
        pdf: documents.filter(d => d.type === 'pdf').length,
        docx: documents.filter(d => d.type === 'docx' || d.type === 'txt' || d.type === 'md').length,
        ppt: documents.filter(d => d.type === 'ppt').length,
        link: documents.filter(d => d.type === 'link').length
    };

    // Statistics
    const indexedCount = documents.filter(d => d.status === 'indexed').length;

    // File type icon and color
    const getFileIcon = (type: Document['type']) => {
        switch (type) {
            case 'pdf':
                return <FileText className="text-danger" size={20} />;
            case 'docx':
                return <FileText className="text-caramel" size={20} />;
            case 'txt':
            case 'md':
                return <FileText className="text-muted" size={20} />;
            case 'ppt':
                return <Presentation className="text-berry" size={20} />;
            case 'link':
                return <LinkIcon className="text-gold" size={20} />;
        }
    };

    // Status icon and badge
    const getStatusBadge = (doc: Document) => {
        switch (doc.status) {
            case 'indexed':
                return (
                    <div className="flex items-center gap-1.5                     text-mint">
                        <CheckCircle size={16} />
                        <span className="text-xs font-medium">Indexed</span>
                    </div>
                );
            case 'processing':
                return (
                    <div className="flex items-center gap-1.5                     text-caramel">
                        <Clock size={16} className="animate-spin" />
                        <span className="text-xs font-medium">Processing {doc.indexProgress}%</span>
                    </div>
                );
            case 'failed':
                return (
                    <div className="flex items-center gap-1.5                     text-danger">
                        <XCircle size={16} />
                        <span className="text-xs font-medium">Failed</span>
                    </div>
                );
            case 'queued':
                return (
                    <div className="flex items-center gap-1.5                     text-muted">
                        <Pause size={16} />
                        <span className="text-xs font-medium">Queued</span>
                    </div>
                );
        }
    };

    // Format file size
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return 'N/A';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
        return date.toLocaleDateString();
    };

    // Handle document selection
    const toggleDocSelection = (docId: string) => {
        const newSelected = new Set(selectedDocs);
        if (newSelected.has(docId)) {
            newSelected.delete(docId);
        } else {
            newSelected.add(docId);
        }
        setSelectedDocs(newSelected);
    };

    // Handle select all
    const handleSelectAll = () => {
        if (selectedDocs.size === filteredDocuments.length) {
            setSelectedDocs(new Set());
        } else {
            setSelectedDocs(new Set(filteredDocuments.map(d => d.id)));
        }
    };

    // Bulk delete
    const handleBulkDelete = async () => {
        if (selectedDocs.size === 0) return;

        try {
            // Add all to deleting state for animation
            setDeletingDocs(new Set(selectedDocs));

            // Delete all selected documents
            const deletePromises = Array.from(selectedDocs).map(docId =>
                fetch(`${API_BASE_URL}/api/documents/${docId}`, {
                    method: 'DELETE'
                })
            );

            await Promise.all(deletePromises);

            // Wait for animation to complete
            setTimeout(() => {
                setDocuments(documents.filter(d => !selectedDocs.has(d.id)));
                setDeletingDocs(new Set());
                setSelectedDocs(new Set());
            }, 300);
        } catch (error) {
            console.error('Error deleting documents:', error);
            setDeletingDocs(new Set());
            alert('Failed to delete some documents');
        }
    };

    return (
        <div className="flex-1 overflow-y-auto bg-canvas relative h-full w-full">
            {/* Header */}
            <PageHeader
                eyebrow="Document Intelligence"
                title="Knowledge Base"
                icon={BookOpen}
                description={`Manage documents for AI-powered responses · ${indexedCount}/${documents.length} indexed`}
            />

            <div className="max-w-[1600px] mx-auto py-8 px-8 flex flex-col gap-6">

                    {listError && (
                        <div role="alert" className="text-danger">
                            Could not load documents. <button className="underline" onClick={fetchDocuments}>Retry</button>
                        </div>
                    )}
                    {/* Tabs */}
                    <div className="flex items-center gap-2 border-b border-line">
                        {[
                            { key: 'all' as FileTypeTab, label: 'All Documents', count: tabCounts.all },
                            { key: 'pdf' as FileTypeTab, label: 'PDFs', count: tabCounts.pdf },
                            { key: 'docx' as FileTypeTab, label: 'Documents', count: tabCounts.docx },
                            { key: 'ppt' as FileTypeTab, label: 'Presentations', count: tabCounts.ppt },
                            { key: 'link' as FileTypeTab, label: 'Web Links', count: tabCounts.link }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setSelectedTab(tab.key)}
                                className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${selectedTab === tab.key
                                    ? 'text-caramel border-caramel'
                                    : 'text-muted border-transparent hover:text-ink'
                                    }`}
                            >
                                {tab.label}
                                <span className="ml-2 px-2 py-0.5 bg-surface-2 text-muted rounded-full text-xs">
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Search and Filter Bar */}
                    <div className="flex items-center gap-3">
                        <div className="relative w-1/2">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2                             text-muted/70" />
                            <input
                                type="text"
                                placeholder="Search documents..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                                            className="input w-full py-2 px-3 pl-9 text-sm focus:outline-none focus:ring-2 focus:ring-caramel/40 focus:border-caramel"
                            />
                        </div>
                        {filteredDocuments.length > 0 && (
                                                        <button className="btn-secondary flex items-center gap-2 px-3 py-2 text-sm font-medium">
                                Sort by <ChevronDown size={14} />
                            </button>
                        )}
                        <button
                            onClick={() => setUploadModalOpen(true)}
                            className="btn-primary flex items-center gap-2 px-4 py-2 font-medium text-sm ml-auto"
                        >
                            <Upload size={16} />
                            <span>Add New</span>
                        </button>
                    </div>

                    {/* Bulk Actions Bar */}
                    {selectedDocs.size > 0 && (
                        <div className="flex items-center justify-between px-4 py-3 bg-gold/10 border border-gold/30 rounded-lg">
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={selectedDocs.size === filteredDocuments.length}
                                    onChange={handleSelectAll}
                                    className="w-4 h-4 accent-caramel rounded cursor-pointer"
                                />
                                <span className="text-sm font-medium text-ink">
                                    {selectedDocs.size} selected
                                </span>
                            </div>
                            <button
                                onClick={handleBulkDelete}
                                className="flex items-center gap-2 px-3 py-1.5 bg-danger text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                            >
                                <Trash2 size={16} />
                                Delete Selected
                            </button>
                        </div>
                    )}

                    {/* Document List */}
                    {filteredDocuments.length > 0 ? (
                        <div className="space-y-2">
                            {filteredDocuments.map(doc => (
                                <div
                                    key={doc.id}
                                    className={`card card-hover p-4 transition-all ${
                                        selectedDocs.has(doc.id) ? 'border-caramel bg-gold/10' : ''
                                    } ${
                                        deletingDocs.has(doc.id) ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
                                    }`}
                                    style={{ transition: 'opacity 0.3s ease-out, transform 0.3s ease-out' }}
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Left: Checkbox + Icon + Name */}
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <input
                                                type="checkbox"
                                                checked={selectedDocs.has(doc.id)}
                                                onChange={() => toggleDocSelection(doc.id)}
                                                className="w-4 h-4 accent-caramel rounded cursor-pointer flex-shrink-0"
                                            />

                                            <div className="flex-shrink-0">
                                                {getFileIcon(doc.type)}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <h3 className="                                                text-sm font-semibold text-ink truncate">
                                                    {doc.name}
                                                </h3>
                                                {doc.description && (
                                                                                                    <p className="text-xs text-muted line-clamp-1 mt-0.5">
                                                        {doc.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Middle: Status + Metadata */}
                                        <div className="flex items-center gap-6 flex-shrink-0">
                                            <div className="flex flex-col items-start gap-1">
                                                {getStatusBadge(doc)}
                                                {doc.status === 'indexed' && (
                                                    <div className="text-xs text-muted flex items-center gap-1">
                                                        <Layers size={12} className="text-gold" />
                                                        <span>{doc.chunksCount?.toLocaleString()} chunks</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="text-xs text-muted flex flex-col gap-1">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-medium">{formatFileSize(doc.size)}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <span>{formatDate(doc.uploadedAt)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right: Actions */}
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            {doc.status === 'indexed' && (
                                                <button 
                                                    onClick={() => handleViewDocument(doc)}
                                                    className="px-3 py-1.5 text-xs font-medium text-caramel hover:bg-gold/10 rounded-md transition-colors border border-caramel/30"
                                                >
                                                    View
                                                </button>
                                            )}
                                            {(doc.status === 'indexed' || doc.status === 'failed') && (
                                                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted hover:bg-surface-2 rounded-md transition-colors border border-line">
                                                    <RefreshCw size={13} />
                                                    Reindex
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(doc.id)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/10 rounded-md transition-colors border border-danger/30"
                                            >
                                                <Trash2 size={13} />
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    {/* Progress bar for processing - Full width below */}
                                    {doc.status === 'processing' && doc.indexProgress !== undefined && (
                                        <div className="mt-3">
                                            <div className="flex items-center justify-between                                             text-xs text-muted mb-1.5">
                                                <span>Processing document...</span>
                                                <span className="font-medium">{doc.indexProgress}%</span>
                                            </div>
                                                                                        <div className="w-full bg-surface-2 rounded-full h-1.5">
                                                <div
                                                                                                className="bg-gold-glow h-1.5 rounded-full transition-all duration-300"
                                                    style={{ width: `${doc.indexProgress}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Error message - Full width below */}
                                    {doc.status === 'failed' && doc.errorMessage && (
                                        <div className="mt-3 text-xs text-danger bg-danger/10 px-3 py-2 rounded-md border border-danger/30">
                                            <span className="font-medium">Error: </span>{doc.errorMessage}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        // Empty State
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="w-16 h-16 bg-surface-2 rounded-full flex items-center justify-center mb-4">
                                <CocoaBean className="w-8 h-8 text-gold/60" />
                            </div>
                            <h3 className="font-display text-lg font-semibold text-ink mb-2">
                                {searchQuery ? 'No documents found' : 'No documents yet'}
                            </h3>
                            <p className="text-sm text-muted mb-6 max-w-sm">
                                {searchQuery
                                    ? 'Try adjusting your search or filter criteria'
                                    : 'Upload your first document to get started with AI-powered knowledge retrieval'}
                            </p>
                            {!searchQuery && (
                                <button
                                    onClick={() => setUploadModalOpen(true)}
                                    className="btn-primary flex items-center gap-2 px-4 py-2.5"
                                >
                                    <Upload size={18} />
                                    Upload Document
                                </button>
                            )}
                        </div>
                    )}

                {/* Enhanced Upload Modal */}
                {uploadModalOpen && (
                    <div className="fixed inset-0 bg-[#1A0F0A]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="card shadow-lift p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-display text-2xl font-bold text-ink">Upload Document</h2>
                                <button
                                    onClick={resetUploadModal}
                                    disabled={uploadProgress.isUploading}
                                    className="text-muted/70 hover:text-muted transition-colors disabled:opacity-50"
                                >
                                    <XCircle size={24} />
                                </button>
                            </div>

                            {/* Upload Progress/Success/Error Display */}
                            {uploadProgress.status !== 'idle' && (
                                <div className={`mb-4 p-4 rounded-lg border ${
                                    uploadProgress.status === 'success' ? 'bg-mint/10 border-mint/30' :
                                    uploadProgress.status === 'error' ? 'bg-danger/10 border-danger/30' :
                                    'bg-gold/10 border-gold/30'
                                }`}>
                                    <div className="flex items-center gap-3">
                                        {uploadProgress.status === 'uploading' || uploadProgress.status === 'processing' ? (
                                            <Clock size={20} className="text-caramel animate-spin" />
                                        ) : uploadProgress.status === 'success' ? (
                                            <CheckCircle size={20} className="text-mint" />
                                        ) : (
                                            <XCircle size={20} className="text-danger" />
                                        )}
                                        <div className="flex-1">
                                            <p className={`font-medium text-sm ${
                                                uploadProgress.status === 'success' ? 'text-mint' :
                                                uploadProgress.status === 'error' ? 'text-danger' :
                                                'text-ink'
                                            }`}>
                                                {uploadProgress.message}
                                            </p>
                                            {uploadProgress.status === 'success' && (
                                                <div className="mt-2 grid grid-cols-3 gap-3 text-xs">
                                                    {uploadProgress.chunksCount !== undefined && (
                                                        <div className="bg-surface px-3 py-2 rounded border border-mint/30">
                                                            <p className="text-muted">Chunks Created</p>
                                                            <p className="font-bold text-mint">{uploadProgress.chunksCount}</p>
                                                        </div>
                                                    )}
                                                    {uploadProgress.totalDocuments !== undefined && (
                                                        <div className="bg-surface px-3 py-2 rounded border border-mint/30">
                                                            <p className="text-muted">Total Indexed</p>
                                                            <p className="font-bold text-mint">{uploadProgress.totalDocuments}</p>
                                                        </div>
                                                    )}
                                                    {uploadProgress.fileSize !== undefined && (
                                                        <div className="bg-surface px-3 py-2 rounded border border-mint/30">
                                                            <p className="text-muted">File Size</p>
                                                            <p className="font-bold text-mint">{formatFileSize(uploadProgress.fileSize)}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Collection Selector */}
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-ink mb-2">
                                    Collection Category
                                </label>
                                <select
                                    value={selectedCollection}
                                    onChange={(e) => setSelectedCollection(e.target.value)}
                                    disabled={uploadProgress.isUploading}
                                    className="input w-full py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:bg-surface-2"
                                >
                                    <option value="documents">Documents (General)</option>
                                    <option value="urls">URLs (Web Content)</option>
                                    <option value="code">Code (Technical Docs)</option>
                                    <option value="research">Research (Papers & Articles)</option>
                                    <option value="support">Support (FAQs & Guides)</option>
                                </select>
                            </div>

                            {/* File Upload Section */}
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-ink mb-2">
                                    Select File
                                </label>
                                <div
                                    onDrop={handleFileDrop}
                                    onDragOver={(e) => e.preventDefault()}
                                    className="border-2 border-dashed border-line hover:border-caramel bg-surface-2/50 rounded-lg p-4 text-center transition-colors cursor-pointer"
                                >
                                    {selectedFile ? (
                                        <div className="flex items-center justify-center gap-3">
                                            <FileText className="w-6 h-6 text-caramel" />
                                            <div className="text-left">
                                                <p className="text-sm font-semibold text-ink">{selectedFile.name}</p>
                                                <p className="text-xs text-muted">
                                                    {formatFileSize(selectedFile.size)}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => setSelectedFile(null)}
                                                disabled={uploadProgress.isUploading}
                                                className="ml-auto text-danger hover:opacity-80 disabled:opacity-50"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <CocoaBean className="w-8 h-8 text-gold/60 mx-auto mb-1.5" />
                                            <p className="text-xs text-muted mb-1">
                                                Drag and drop your file here, or click to browse
                                            </p>
                                            <p className="text-xs text-muted/70 mb-2">
                                                PDF, DOCX, PPT, TXT, MD (Max 50MB)
                                            </p>
                                            <label className="btn-primary inline-block px-3 py-1.5 cursor-pointer text-xs font-medium">
                                                <input
                                                    type="file"
                                                    onChange={handleFileSelect}
                                                    accept=".pdf,.docx,.pptx,.txt,.md"
                                                    disabled={uploadProgress.isUploading}
                                                    className="hidden"
                                                />
                                                Choose File
                                            </label>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* OR Divider */}
                            <div className="flex items-center gap-4 mb-4">
                                <div className="flex-1 h-px bg-line"></div>
                                <span className="text-xs text-muted font-medium">OR</span>
                                <div className="flex-1 h-px bg-line"></div>
                            </div>

                            {/* Web Link Section */}
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-ink mb-2">
                                    Add Web Link
                                </label>
                                <div className="relative">
                                    <LinkIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted/70" />
                                    <input
                                        type="url"
                                        value={webLink}
                                        onChange={(e) => setWebLink(e.target.value)}
                                        disabled={uploadProgress.isUploading}
                                        placeholder="https://example.com/documentation"
                                        className="input w-full py-2.5 px-4 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-caramel/40 focus:border-caramel disabled:bg-surface-2"
                                    />
                                </div>
                            </div>

                            {/* Description Field */}
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-ink mb-2">
                                    Document Description (Optional)
                                    <span className="text-xs font-normal text-muted ml-2">
                                        (What data does this document contain?)
                                    </span>
                                </label>
                                <textarea
                                    value={fileDescription}
                                    onChange={(e) => setFileDescription(e.target.value)}
                                    disabled={uploadProgress.isUploading}
                                    placeholder="E.g., Comprehensive product specifications and technical requirements for Q4 2024 releases..."
                                    rows={2}
                                    maxLength={200}
                                    className="input w-full py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-caramel/40 focus:border-caramel resize-none disabled:bg-surface-2"
                                />
                                <p className="text-xs text-muted mt-1">
                                    {fileDescription.length}/200 characters
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={resetUploadModal}
                                    disabled={uploadProgress.isUploading}
                                    className="btn-secondary flex-1 px-4 py-2.5 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpload}
                                    disabled={(!selectedFile && !webLink) || uploadProgress.isUploading}
                                    className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                                        (selectedFile || webLink) && !uploadProgress.isUploading
                                            ? 'btn-primary'
                                            : 'bg-surface-2 text-muted/70 cursor-not-allowed'
                                    }`}
                                >
                                    {uploadProgress.isUploading ? (
                                        <>
                                            <Clock size={16} className="animate-spin" />
                                            <span>Processing...</span>
                                        </>
                                    ) : (
                                        <span>Upload & Index</span>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default KnowledgeBasePage;
