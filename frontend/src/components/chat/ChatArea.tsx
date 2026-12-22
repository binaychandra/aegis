import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Line, Bar } from 'react-chartjs-2';
import { API_BASE_URL } from '../../config/api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

import {
    Mic,
    Paperclip,
    ArrowUp,
    TrendingUp,
    Lightbulb,
    Zap,
    BarChart3,
    Database,
    FileText,
    Search,
    Globe,
    FileSpreadsheet,
    Brain,
    Target,
    User,
    Bot,
    ChevronDown,
    ChevronRight
} from 'lucide-react';
import { Message } from '../../types';
import { ChocolateGrid } from '../ui/Motifs';
import { useChartTheme } from '../../theme/chartTheme';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const ChatArea: React.FC = () => {
    const ct = useChartTheme();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [hasStarted, setHasStarted] = useState(false);
    const [isStreaming, setIsStreaming] = useState(false);
    const [documentCollection, setDocumentCollection] = useState('documents');
    const [selectedDirective, setSelectedDirective] = useState<'npd-research' | 'db' | 'docs' | 'data-analysis' | null>('npd-research');
    const [showProgressSteps, setShowProgressSteps] = useState(false);
    const [progressSteps, setProgressSteps] = useState<{type: string, status: 'pending' | 'active' | 'complete', data?: any}[]>([]);
    const [streamingAnalysis, setStreamingAnalysis] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const shouldAutoScrollRef = useRef(true);

    const scrollToBottom = () => {
        if (shouldAutoScrollRef.current) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Auto-resize textarea
    const handleInputChange = (value: string) => {
        setInputValue(value);
        
        // Auto-resize textarea
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const scrollHeight = textareaRef.current.scrollHeight;
            const lineHeight = 24;
            const maxHeight = lineHeight * 5;
            textareaRef.current.style.height = Math.min(scrollHeight, maxHeight) + 'px';
        }
    };

    // Parse input to extract route and question
    const parseInput = (input: string): { endpoint: string; question: string; useRag: boolean; isResearch: boolean; isDataAnalysis: boolean } => {
        const trimmed = input.trim();
        
        // Use selected directive instead of @ mentions
        if (selectedDirective === 'npd-research') {
            return {
                endpoint: '/api/research/stream',
                question: trimmed,
                useRag: false,
                isResearch: true,
                isDataAnalysis: false
            };
        } else if (selectedDirective === 'db') {
            return {
                endpoint: '/api/llm/database/answer/stream',
                question: trimmed,
                useRag: false,
                isResearch: false,
                isDataAnalysis: false
            };
        } else if (selectedDirective === 'docs') {
            return {
                endpoint: '/api/llm/answer/stream',
                question: trimmed,
                useRag: true,
                isResearch: false,
                isDataAnalysis: false
            };
        } else if (selectedDirective === 'data-analysis') {
            return {
                endpoint: '/api/analysis/chart-data',
                question: trimmed,
                useRag: false,
                isResearch: false,
                isDataAnalysis: true
            };
        } else {
            return {
                endpoint: '/api/llm/answer/stream',
                question: trimmed,
                useRag: false,
                isResearch: false,
                isDataAnalysis: false
            };
        }
    };

    const handleSend = async () => {
        if (!inputValue.trim() || isStreaming) return;

        const newMessage: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, newMessage]);
        const userInput = inputValue;
        setInputValue('');
        
        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
        
        setHasStarted(true);
        setIsStreaming(true);
        
        // Parse input to determine routing
        const { endpoint, question, useRag, isResearch, isDataAnalysis } = parseInput(userInput);
        
        // Only initialize progress steps for research directive
        if (isResearch) {
            setShowProgressSteps(true);
            setStreamingAnalysis(false);
            setProgressSteps([
                { type: 'queries', status: 'pending' },
                { type: 'sources', status: 'pending' },
                { type: 'report', status: 'pending' },
                { type: 'scenarios', status: 'pending' },
                { type: 'predictions', status: 'pending' }
            ]);
        } else {
            setShowProgressSteps(false);
            setProgressSteps([]);
        }

        // Create placeholder for bot response
        const botMessageId = (Date.now() + 1).toString();
        const botResponse: Message = {
            id: botMessageId,
            text: '',
            sender: 'bot',
            timestamp: new Date(),
            progressSteps: isResearch ? [
                { type: 'queries', status: 'pending' },
                { type: 'sources', status: 'pending' },
                { type: 'report', status: 'pending' },
                { type: 'scenarios', status: 'pending' },
                { type: 'predictions', status: 'pending' }
            ] : undefined,
            showProgress: isResearch
        };
        setMessages((prev) => [...prev, botResponse]);

        // Handle Data Analysis directive separately (non-streaming)
        if (isDataAnalysis) {
            try {
                const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch chart data');
                }

                const chartData = await response.json();
                
                // Store chart data in message for rendering
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === botMessageId
                            ? { 
                                ...msg, 
                                text: `## ${chartData.title}\n\n${chartData.description}`,
                                chartData: chartData 
                            }
                            : msg
                    )
                );
                setIsStreaming(false);
            } catch (error) {
                const errorMessage = `❌ Error fetching data analysis: ${error instanceof Error ? error.message : 'Unknown error'}`;
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === botMessageId
                            ? { ...msg, text: errorMessage }
                            : msg
                    )
                );
                setIsStreaming(false);
            }
            return;
        }

        // Call streaming API endpoint
        try {
            const requestBody = isResearch 
                ? { question, created_by: 'Agent' }
                : { question, collection: documentCollection, max_context_chunks: 7, use_rag: useRag };

            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                throw new Error(`The backend returned HTTP ${response.status}.`);
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let accumulatedText = '';

            if (!reader) throw new Error('The backend returned no response stream.');
            let pending = '';
            let completed = false;
            while (!completed) {
                const { done, value } = await reader.read();
                pending += decoder.decode(value, { stream: !done });
                const lines = pending.split('\n');
                pending = done ? '' : lines.pop() ?? '';

                for (const line of lines) {
                    if (line.startsWith('data: ') && line.trim().length > 6) {
                        try {
                            const jsonStr = line.slice(6).trim();
                            if (jsonStr) {
                                const data = JSON.parse(jsonStr);
                                
                                // Handle research agent events
                                if (isResearch) {
                                    if (data.event === 'queries_generated') {
                                        setMessages(prev => prev.map(msg =>
                                            msg.id === botMessageId && msg.progressSteps
                                                ? { ...msg, progressSteps: msg.progressSteps.map(step =>
                                                    step.type === 'queries'
                                                        ? { ...step, status: 'complete', data: data.queries }
                                                        : step.type === 'sources'
                                                        ? { ...step, status: 'active' }
                                                        : step
                                                )}
                                                : msg
                                        ));
                                    } else if (data.event === 'sources_found') {
                                        setMessages(prev => prev.map(msg =>
                                            msg.id === botMessageId && msg.progressSteps
                                                ? { ...msg, progressSteps: msg.progressSteps.map(step =>
                                                    step.type === 'sources'
                                                        ? { ...step, status: 'complete', data: data.total_sources }
                                                        : step.type === 'report'
                                                        ? { ...step, status: 'active' }
                                                        : step
                                                )}
                                                : msg
                                        ));
                                    } else if (data.event === 'report_ready') {
                                        setMessages(prev => prev.map(msg =>
                                            msg.id === botMessageId && msg.progressSteps
                                                ? { ...msg, progressSteps: msg.progressSteps.map(step =>
                                                    step.type === 'report'
                                                        ? { ...step, status: 'complete', data: data.report_path }
                                                        : step.type === 'scenarios'
                                                        ? { ...step, status: 'active' }
                                                        : step
                                                )}
                                                : msg
                                        ));
                                    } else if (data.event === 'scenarios_generated') {
                                        setMessages(prev => prev.map(msg =>
                                            msg.id === botMessageId && msg.progressSteps
                                                ? { ...msg, progressSteps: msg.progressSteps.map(step =>
                                                    step.type === 'scenarios'
                                                        ? { ...step, status: 'complete', data: data.scenarios.length }
                                                        : step.type === 'predictions'
                                                        ? { ...step, status: 'active' }
                                                        : step
                                                )}
                                                : msg
                                        ));
                                    } else if (data.event === 'predictions_complete') {
                                        setMessages(prev => prev.map(msg =>
                                            msg.id === botMessageId && msg.progressSteps
                                                ? { ...msg, progressSteps: msg.progressSteps.map(step =>
                                                    step.type === 'predictions'
                                                        ? { ...step, status: 'complete', data: data.predictions.length }
                                                        : step
                                                )}
                                                : msg
                                        ));
                                    } else if (data.event === 'analysis_start') {
                                        // Collapse progress steps when analysis starts
                                        setMessages(prev => prev.map(msg =>
                                            msg.id === botMessageId
                                                ? { ...msg, showProgress: false }
                                                : msg
                                        ));
                                    } else if (data.event === 'analysis_streaming') {
                                        // Mark all steps complete and start streaming
                                        if (!streamingAnalysis) {
                                            setStreamingAnalysis(true);
                                            setShowProgressSteps(true); // Keep visible but collapsed
                                        }
                                        shouldAutoScrollRef.current = true; // Enable auto-scroll for new content
                                        accumulatedText += data.content;
                                        setMessages((prev) =>
                                            prev.map((msg) =>
                                                msg.id === botMessageId
                                                    ? { ...msg, text: accumulatedText }
                                                    : msg
                                            )
                                        );
                                    } else if (data.event === 'analysis_complete') {
                                        setIsStreaming(false);
                                        setShowProgressSteps(true); // Keep collapsed at end
                                    } else if (data.event === 'done') {
                                        completed = true;
                                        setIsStreaming(false);
                                    } else if (data.event === 'error') {
                                        throw new Error(data.error);
                                    }
                                } else {
                                    // Handle LLM events
                                    if (data.type === 'content') {
                                        shouldAutoScrollRef.current = true; // Enable auto-scroll for new content
                                        accumulatedText += data.content;
                                        setMessages((prev) =>
                                            prev.map((msg) =>
                                                msg.id === botMessageId
                                                    ? { ...msg, text: accumulatedText }
                                                    : msg
                                            )
                                        );
                                    } else if (data.type === 'sources') {
                                        console.log('Sources:', data.sources);
                                    } else if (data.type === 'done') {
                                        completed = true;
                                        setIsStreaming(false);
                                    } else if (data.type === 'error') {
                                        throw new Error(data.error);
                                    }
                                }
                            }
                        } catch (e) {
                            // Silently skip malformed JSON lines
                            if (e instanceof SyntaxError) {
                                console.warn('Skipped malformed SSE line:', line);
                            } else {
                                throw e;
                            }
                        }
                    }
                }
                if (done && !completed) throw new Error('The response stream ended early. Please retry.');
            }
        } catch (error) {
            const message = isResearch && error instanceof Error
                ? `NPD Research: ${error.message}`
                : selectedDirective === 'docs'
                ? 'Document search failed. Check the OpenRouter key, embedding model and vector storage in the backend logs.'
                : 'Sorry, I encountered an error. Please try again.';
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === botMessageId
                        ? { ...msg, text: message, progressSteps: undefined, showProgress: false }
                        : msg
                )
            );
            console.error('Error calling API:', error);
            setIsStreaming(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const suggestions = [
        {
            icon: <Lightbulb size={20} />,
            text: "Help me create an NPD in chocolate category",
            color: "blue" as const
        },
        {
            icon: <Zap size={20} />,
            text: "Analyze competitor pricing for energy drinks",
            color: "green" as const
        },
        {
            icon: <BarChart3 size={20} />,
            text: "Forecast Q4 sales for plant-based snacks",
            color: "purple" as const
        }
    ];

    const newsItems = [
        { category: "CHOCOLATE", title: "Cocoa prices hit 5-year high amid supply concerns", source: "MarketWatch", time: "2h ago" },
        { category: "BEVERAGES", title: "New functional soda brand raises $50M Series B", source: "TechCrunch", time: "4h ago" },
        { category: "SNACKS", title: "Global demand for protein bars projected to double by 2026", source: "Bloomberg", time: "6h ago" },
        { category: "DAIRY", title: "Plant-based cheese market sees 15% YoY growth", source: "FoodDive", time: "8h ago" },
        { category: "PACKAGING", title: "EU regulations on plastic packaging to tighten in 2024", source: "Reuters", time: "12h ago" }
    ];

    const directiveOptions = [
        {
            value: 'npd-research' as const,
            label: 'NPD Research',
            icon: TrendingUp,
            activeClasses: 'bg-mint/10 border-mint text-mint',
            inactiveClasses: 'bg-surface border-line text-muted hover:border-mint/50 hover:bg-mint/10',
            chipClasses: 'bg-mint/10 border-mint text-mint',
            iconActive: 'text-mint'
        },
        {
            value: 'db' as const,
            label: 'Database',
            icon: Database,
            activeClasses: 'bg-caramel/10 border-caramel text-caramel',
            inactiveClasses: 'bg-surface border-line text-muted hover:border-caramel/50 hover:bg-caramel/10',
            chipClasses: 'bg-caramel/10 border-caramel text-caramel',
            iconActive: 'text-caramel'
        },
        {
            value: 'docs' as const,
            label: 'Documents',
            icon: FileText,
            activeClasses: 'bg-berry/10 border-berry text-berry',
            inactiveClasses: 'bg-surface border-line text-muted hover:border-berry/50 hover:bg-berry/10',
            chipClasses: 'bg-berry/10 border-berry text-berry',
            iconActive: 'text-berry'
        }
        // TEMPORARILY DISABLED - Data Analysis (Chart.js implementation intact)
        // Uncomment below to re-enable Data Analysis directive
        // ,{
        //     value: 'data-analysis' as const,
        //     label: 'Data Analysis',
        //     icon: BarChart3,
        //     activeClasses: 'bg-gold/10 border-gold text-caramel',
        //     inactiveClasses: 'bg-surface border-line text-muted hover:border-gold/50 hover:bg-gold/10',
        //     chipClasses: 'bg-gold/10 border-gold text-caramel',
        //     iconActive: 'text-caramel'
        // }
    ];

    const handleSuggestionClick = (text: string) => {
        setInputValue(text);
        // Focus the input (optional, but good UX)
        const inputElement = document.querySelector('.chat-input') as HTMLTextAreaElement;
        if (inputElement) {
            inputElement.focus();
        }
    };

    // Chart.js options themed via useChartTheme (re-created when the theme changes)
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    color: ct.text,
                    font: {
                        size: 12,
                        family: "'Inter', sans-serif"
                    }
                }
            },
            tooltip: {
                backgroundColor: ct.tooltipBg,
                titleColor: ct.text,
                bodyColor: ct.text,
                borderColor: ct.tooltipBorder,
                borderWidth: 1,
                padding: 12
            }
        },
        scales: {
            x: {
                grid: { color: ct.grid },
                ticks: { color: ct.axis, font: { size: 11 } }
            },
            y: {
                grid: { color: ct.grid },
                ticks: { color: ct.axis, font: { size: 11 } }
            }
        }
    };

    return (
        <div className="flex flex-col flex-1 h-full relative bg-canvas overflow-hidden">
            {/* Welcome backdrop (only before the conversation starts) */}
            {!hasStarted && <ChocolateGrid opacity={0.7} />}
            {/* Messages Area */}
            <div className={`
        flex flex-col flex-1 overflow-y-auto py-8 scroll-smooth
        ${!hasStarted ? 'hidden' : ''}
      `}>
                <div className="w-full max-w-[800px] mx-auto px-6 flex flex-col gap-4 pb-[100px]">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className="relative w-full"
                        >
                            <div
                                className={`w-full ${
                                    msg.sender === 'user'
                                        ? 'bg-cocoa text-[#FBF7F2] p-3 rounded-2xl rounded-br-md shadow-card'
                                        : 'bg-surface-2 border border-line text-ink p-4 rounded-2xl rounded-bl-md'
                                }`}
                            >
                                {msg.sender === 'user' ? (
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gold-glow flex items-center justify-center shadow-sm shrink-0">
                                            <User className="w-5 h-5 text-[#2B1A12]" />
                                        </div>
                                        <div className="text-base leading-relaxed text-[#FBF7F2] font-semibold flex-1 min-w-0 pt-0.5">
                                            {msg.text}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-gold-glow text-[#2B1A12] flex items-center justify-center shrink-0">
                                                <Bot className="w-4 h-4" />
                                            </div>
                                            <span className="px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.18em] bg-gold/15 text-caramel rounded-full">Bot Response</span>
                                            <span className="flex-1 h-px bg-gradient-to-r from-gold/40 to-transparent" />
                                        </div>
                                        <div className="text-base leading-relaxed text-ink markdown-content">
                                            {/* Horizontal Timeline Progress - Show from message data */}
                                            {msg.progressSteps && msg.progressSteps.length > 0 && (
                                                <div className="mb-6 p-4 bg-surface border border-line rounded-xl shadow-card">
                                                    <button
                                                        onClick={() => {
                                                            shouldAutoScrollRef.current = false;
                                                            setMessages(prev => prev.map(m =>
                                                                m.id === msg.id
                                                                    ? { ...m, showProgress: !m.showProgress }
                                                                    : m
                                                            ));
                                                            // Re-enable auto-scroll after a short delay
                                                            setTimeout(() => {
                                                                shouldAutoScrollRef.current = true;
                                                            }, 100);
                                                        }}
                                                        className="flex items-center gap-2 text-sm                                                         font-semibold text-ink hover:text-caramel mb-3 transition-colors"
                                                    >
                                                                                                                <span className="text-caramel">{msg.showProgress ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</span>
                                                        <span>Research Pipeline</span>
                                                        {msg.progressSteps.filter(s => s.status === 'complete').length > 0 && (
                                                                                                                    <span className="text-xs text-muted">
                                                                ({msg.progressSteps.filter(s => s.status === 'complete').length}/{msg.progressSteps.length} complete)
                                                            </span>
                                                        )}
                                                    </button>

                                                    {msg.showProgress && (
                                                        <div className="relative">
                                                            {/* Horizontal line - changes to mint as steps complete */}
                                                            <div className="absolute left-0 right-0 top-5 h-0.5 bg-line"></div>
                                                            {msg.progressSteps.map((step, idx) => {
                                                                const prevStep = msg.progressSteps![idx - 1];
                                                                const isLineGreen = prevStep && prevStep.status === 'complete';
                                                                return idx > 0 && (
                                                                    <div
                                                                        key={`line-${idx}`}
                                                                        className={`absolute top-5 h-0.5 transition-all duration-500 ${isLineGreen ? 'bg-mint' : 'bg-line'}`}
                                                                        style={{
                                                                            left: `${(idx - 1) * (100 / (msg.progressSteps!.length - 1))}%`,
                                                                            width: `${100 / (msg.progressSteps!.length - 1)}%`
                                                                        }}
                                                                    />
                                                                );
                                                            })}

                                                            <div className="flex items-start justify-between gap-2">
                                                                {msg.progressSteps.map((step, idx) => {
                                                                    // Get step icon
                                                                    const StepIcon = step.type === 'queries' ? Search
                                                                        : step.type === 'sources' ? Globe
                                                                        : step.type === 'report' ? FileSpreadsheet
                                                                        : step.type === 'scenarios' ? Target
                                                                        : Brain;

                                                                    return (
                                                                        <div key={idx} className="relative flex-1 flex flex-col items-center">
                                                                            {/* Status indicator with icon and glow */}
                                                                            <div className={`relative z-10 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all mb-2 ${
                                                                                step.status === 'complete'
                                                                                    ? 'bg-mint border-mint shadow-lg shadow-mint/40'
                                                                                    : step.status === 'active'
                                                                                    ? 'bg-gold-glow border-gold animate-pulse shadow-glow'
                                                                                    : 'bg-surface border-line'
                                                                            }`}>
                                                                                {step.status === 'complete' && (
                                                                                    <StepIcon className="w-4 h-4 text-white" />
                                                                                )}
                                                                                {step.status === 'active' && (
                                                                                    <StepIcon className="w-4 h-4 text-[#2B1A12]" />
                                                                                )}
                                                                                {step.status === 'pending' && (
                                                                                    <StepIcon className="w-4 h-4 text-muted/70" />
                                                                                )}
                                                                            </div>

                                                                            {/* Step content */}
                                                                            <div className="flex flex-col items-center text-center">
                                                                                {step.type === 'queries' && (
                                                                                    <>
                                                                                        <span className="text-xs font-medium                                                                                         text-ink">Generate Search Queries</span>
                                                                                        {step.status === 'complete' && step.data && (
                                                                                                                                                                                    <span className="text-xs text-muted">({step.data.length} queries)</span>
                                                                                        )}
                                                                                    </>
                                                                                )}
                                                                                {step.type === 'sources' && (
                                                                                    <>
                                                                                        <span className="text-xs font-medium                                                                                         text-ink">Research Web Sources</span>
                                                                                        {step.status === 'complete' && step.data && (
                                                                                                                                                                                    <span className="text-xs text-muted">({step.data} sources)</span>
                                                                                        )}
                                                                                    </>
                                                                                )}
                                                                                {step.type === 'report' && (
                                                                                    <>
                                                                                        <span className="text-xs font-medium text-ink">Synthesize Report</span>
                                                                                        {step.status === 'complete' && step.data && (
                                                                                            <button
                                                                                                onClick={() => window.open(`${API_BASE_URL}/report/${step.data}?file=${step.data}`, '_blank')}
                                                                                                className="btn-primary mt-1 px-2 py-1 text-xs inline-flex items-center gap-1"
                                                                                            >
                                                                                                <FileText size={12} /> View
                                                                                            </button>
                                                                                        )}
                                                                                    </>
                                                                                )}
                                                                                {step.type === 'scenarios' && (
                                                                                    <>
                                                                                        <span className="text-xs font-medium                                                                                         text-ink">Generate Product Scenarios</span>
                                                                                        {step.status === 'complete' && step.data && (
                                                                                                                                                                                    <span className="text-xs text-muted">({step.data} scenarios)</span>
                                                                                        )}
                                                                                    </>
                                                                                )}
                                                                                {step.type === 'predictions' && (
                                                                                    <>
                                                                                        <span className="text-xs font-medium                                                                                         text-ink">Run ML Predictions</span>
                                                                                        {step.status === 'complete' && step.data && (
                                                                                                                                                                                    <span className="text-xs text-muted">({step.data} predictions)</span>
                                                                                        )}
                                                                                    </>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Main content - Streaming Analysis */}
                                            <div className="transition-all duration-100">
                                                {msg.text ? (
                                                    <>
                                                        <ReactMarkdown
                                                            remarkPlugins={[remarkGfm]}
                                                            components={{
                                                                h1: ({ node, ...props }) => <h1 className="font-display text-2xl font-bold first:mt-0 mt-4 mb-3 text-ink" {...props} />,
                                                                h2: ({ node, ...props }) => <h2 className="font-display text-xl font-semibold first:mt-0 mt-3 mb-2 text-ink" {...props} />,
                                                                h3: ({ node, ...props }) => <h3 className="font-display text-lg font-semibold first:mt-0 mt-2 mb-1 text-ink" {...props} />,
                                                                p: ({ node, ...props }) => <p className="leading-7 text-ink first:mt-0 mt-2 mb-3" {...props} />,
                                                                ul: ({ node, ...props }) => <ul className="list-disc list-inside first:mt-0 mt-2 mb-4 space-y-1 ml-4" {...props} />,
                                                                ol: ({ node, ...props }) => <ol className="list-decimal list-inside first:mt-0 mt-2 mb-4 space-y-1 ml-4" {...props} />,
                                                                li: ({ node, ...props }) => <li className="text-ink leading-relaxed" {...props} />,
                                                                code: ({ node, inline, ...props }: any) =>
                                                                    inline ? (
                                                                        <code className="bg-surface-2 border border-line text-ink px-1.5 py-0.5 rounded text-sm font-mono" {...props} />
                                                                    ) : (
                                                                        <code className="block bg-surface-2 border border-line text-ink p-4 rounded-lg my-3 overflow-x-auto text-sm font-mono" {...props} />
                                                                    ),
                                                                blockquote: ({ node, ...props }) => (
                                                                    <blockquote className="border-l-4 border-gold pl-4 italic my-4 text-muted" {...props} />
                                                                ),
                                                                strong: ({ node, ...props }) => <strong className="font-semibold text-ink" {...props} />,
                                                                em: ({ node, ...props }) => <em className="italic text-ink" {...props} />,
                                                                hr: ({ node, ...props }) => <hr className="my-6 border-line" {...props} />,
                                                                a: ({ node, ...props }) => <a className="text-caramel underline" {...props} />,
                                                                table: ({ node, ...props }) => (
                                                                    <div className="my-4 overflow-x-auto">
                                                                        <table className="w-full text-sm border-collapse border border-line" {...props} />
                                                                    </div>
                                                                ),
                                                                thead: ({ node, ...props }) => <thead className="bg-surface-2" {...props} />,
                                                                th: ({ node, ...props }) => <th className="border border-line px-3 py-2 text-left font-semibold text-ink" {...props} />,
                                                                td: ({ node, ...props }) => <td className="border border-line px-3 py-2 text-ink" {...props} />,
                                                            }}
                                                        >
                                                            {msg.text}
                                                        </ReactMarkdown>
                                                        
                                                        {/* Render Chart if chartData exists */}
                                                        {msg.chartData && (
                                                            <div className="mt-6 card p-6">
                                                                {/* Stats Cards */}
                                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                                                    {msg.chartData.datasets.map((dataset, index) => {
                                                                        const latestValue = dataset.data[dataset.data.length - 1];
                                                                        const previousValue = dataset.data[dataset.data.length - 2];
                                                                        const change = ((latestValue - previousValue) / previousValue * 100).toFixed(1);
                                                                        const isPositive = Number(change) > 0;

                                                                        return (
                                                                            <div key={index} className="bg-surface-2 border border-line rounded-lg p-4">
                                                                                <div className="flex items-start justify-between">
                                                                                    <div>
                                                                                        <p className="text-sm text-muted mb-1">{dataset.label}</p>
                                                                                        <p className="text-2xl font-bold text-ink">{latestValue.toFixed(1)}</p>
                                                                                    </div>
                                                                                    <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded ${
                                                                                        isPositive ? 'bg-mint/15 text-mint' : 'bg-danger/15 text-danger'
                                                                                    }`}>
                                                                                        <TrendingUp className={`h-3 w-3 ${isPositive ? '' : 'rotate-180'}`} />
                                                                                        {Math.abs(Number(change))}%
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>

                                                                {/* Chart */}
                                                                <div className="h-[400px]">
                                                                    {msg.chartData.chartType === 'bar' ? (
                                                                        <Bar 
                                                                            data={{
                                                                                labels: msg.chartData.labels,
                                                                                datasets: msg.chartData.datasets.map((dataset, i) => ({
                                                                                    ...dataset,
                                                                                    borderColor: ct.series[i % ct.series.length],
                                                                                    backgroundColor: ct.series[i % ct.series.length]
                                                                                }))
                                                                            }}
                                                                            options={chartOptions}
                                                                        />
                                                                    ) : (
                                                                        <Line 
                                                                            data={{
                                                                                labels: msg.chartData.labels,
                                                                                datasets: msg.chartData.datasets.map((dataset, i) => ({
                                                                                    ...dataset,
                                                                                    borderColor: ct.series[i % ct.series.length],
                                                                                    backgroundColor: `${ct.series[i % ct.series.length]}33`,
                                                                                    fill: true
                                                                                }))
                                                                            }}
                                                                            options={chartOptions}
                                                                        />
                                                                    )}
                                                                </div>
                                                                
                                                                <p className="text-xs text-muted text-center mt-4 flex items-center justify-center gap-1.5">
                                                                    <Lightbulb size={14} className="text-gold shrink-0" /> This is sample data. In production, charts will be generated by AI analyzing your actual business data.
                                                                </p>
                                                            </div>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="flex items-center gap-2 py-2">
                                                        <div className="flex space-x-1">
                                                            <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                                            <div className="w-2 h-2 bg-caramel rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                                            <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                                        </div>
                                                        <span className="text-sm text-muted">Thinking...</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area - Centered initially, bottom when active */}
            <div className={`
        w-full transition-all duration-500 ease-out flex justify-center z-10
        ${!hasStarted ? 'h-full items-center pt-8' : 'absolute bottom-0 left-0 py-4 bg-gradient-to-t from-canvas via-canvas/90 to-transparent'}
      `}>
                <div className="w-full max-w-[800px] px-6 flex flex-col gap-4 items-center">

                    {/* Welcome Section (Only visible initially) */}
                    <div className={`
            text-center w-full transition-all duration-300 ease-out
            ${hasStarted ? 'opacity-0 -translate-y-5 pointer-events-none hidden' : ''}
          `}>
                        <div className="mb-6">
                            <h1 className="font-display text-4xl font-bold text-ink mb-2 tracking-tight md:text-3xl">
                                Good Morning, John
                            </h1>
                            <p className="text-lg text-muted mb-6">
                                Ready to innovate? Start by exploring trends or creating a new product.
                            </p>
                        </div>

                        {/* Suggestions Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mb-2 justify-center">
                            {suggestions.map((suggestion, index) => (
                                <div
                                    key={index}
                                    className="card card-hover flex items-center gap-3 px-4 py-3 cursor-pointer text-left h-auto min-h-[60px]"
                                    onClick={() => handleSuggestionClick(suggestion.text)}
                                >
                                    <div className={`
                    p-1.5 rounded-lg flex items-center justify-center shrink-0
                    ${suggestion.color === 'blue' ? 'bg-caramel/10 text-caramel' : ''}
                    ${suggestion.color === 'green' ? 'bg-mint/10 text-mint' : ''}
                    ${suggestion.color === 'purple' ? 'bg-berry/10 text-berry' : ''}
                  `}>
                                        {suggestion.icon}
                                    </div>
                                    <span className="text-sm font-medium text-ink leading-snug">
                                        {suggestion.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {selectedDirective === 'docs' && (
                        <label className="flex items-center gap-2 mb-2 text-xs text-muted">
                            Search collection
                            <select className="rounded border border-line bg-surface px-2 py-1 text-ink"
                                value={documentCollection} disabled={isStreaming}
                                onChange={e => setDocumentCollection(e.target.value)}>
                                <option value="documents">Documents (General)</option>
                                <option value="urls">URLs</option>
                                <option value="code">Code</option>
                                <option value="research">Research</option>
                                <option value="support">Support</option>
                            </select>
                        </label>
                    )}
                    {/* Input Box */}
                    <div className={`
                        w-full relative card transition-all duration-200 focus-within:border-caramel focus-within:shadow-lift
                        ${hasStarted ? 'rounded-xl' : 'rounded-2xl'}
                    `}>
                        <textarea
                            ref={textareaRef}
                            value={inputValue}
                            onChange={(e) => handleInputChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={`Ask anything...${selectedDirective ? ` (${selectedDirective === 'npd-research' ? 'Research' : selectedDirective === 'db' ? 'Database' : selectedDirective === 'docs' ? 'Docs' : 'Data Analysis'})` : ''}`}
                            className={`
                                chat-input w-full bg-transparent border-none text-base text-ink resize-none outline-none leading-relaxed placeholder:text-muted/70
                                ${hasStarted ? 'p-3 pr-32 pb-11' : 'p-6 pr-32 pb-12'}
                            `}
                            style={{
                                minHeight: hasStarted ? '3.5rem' : '8rem',
                                maxHeight: hasStarted ? '150px' : '8rem',
                                overflowY: 'auto'
                            }}
                        />

                        {/* Directive Selector Controls */}
                        <div className="absolute left-3 bottom-2 flex items-center gap-1.5">
                            {directiveOptions.map((option) => {
                                const OptionIcon = option.icon;
                                const isActive = selectedDirective === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        onClick={() => setSelectedDirective(isActive ? null : option.value)}
                                        className={`px-2 py-1 rounded border flex items-center gap-1 transition-all text-xs ${
                                            isActive ? option.activeClasses : option.inactiveClasses
                                        }`}
                                    >
                                        <OptionIcon size={12} className={isActive ? option.iconActive : 'text-muted/70'} />
                                        <span>{option.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="absolute right-3 bottom-3 flex items-center gap-2">
                            <button type="button" className="p-2 rounded-lg text-muted/70 transition-all flex items-center justify-center hover:bg-surface-2 hover:text-muted">
                                <Paperclip size={20} />
                            </button>
                            <button type="button" className="p-2 rounded-lg text-muted/70 transition-all flex items-center justify-center hover:bg-surface-2 hover:text-muted">
                                <Mic size={20} />
                            </button>
                            <button
                                type="submit"
                                disabled={!inputValue.trim() || isStreaming}
                                onClick={handleSend}
                                className={`
                  p-2 rounded-lg flex items-center justify-center transition-all
                  ${inputValue.trim() && !isStreaming
                                        ? 'btn-primary cursor-pointer'
                                        : 'bg-surface-2 text-muted/70 cursor-not-allowed'}
                `}
                            >
                                <ArrowUp size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Trending News (Only visible initially) */}
                    <div className={`
            w-full max-w-[680px] mx-auto mt-2 transition-opacity duration-300
            ${hasStarted ? 'opacity-0 pointer-events-none hidden' : ''}
          `}>
                        <h3 className="eyebrow mb-3 flex items-center justify-start gap-2">
                            <TrendingUp size={16} className="text-caramel" />
                            Trending in FMCG
                        </h3>
                        <div className="flex flex-col gap-2">
                            {newsItems.slice(0, 3).map((news, index) => (
                                <div
                                    key={index}
                                    className="card card-hover px-3 py-2 cursor-pointer flex items-center gap-3 h-10"
                                >
                                    <div className="p-1 bg-gold/10 text-caramel rounded-md flex items-center justify-center shrink-0">
                                        <TrendingUp size={14} />
                                    </div>
                                    <span className="text-[10px] font-bold text-mint bg-mint/10 px-1.5 py-0.5 rounded uppercase tracking-wide whitespace-nowrap shrink-0 md:hidden">
                                        {news.category}
                                    </span>
                                    <div className="text-sm font-medium text-ink text-left whitespace-nowrap overflow-hidden text-ellipsis flex-1">
                                        {news.title}
                                    </div>
                                    <span className="text-[10px] text-muted/70 whitespace-nowrap shrink-0 ml-auto">
                                        {news.time}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatArea;
