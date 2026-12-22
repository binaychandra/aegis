import React, { useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle, Loader, Circle, ExternalLink } from 'lucide-react';
import { useResearchStream, StreamStep } from '../../hooks/useResearchStream';
import { API_BASE_URL } from '../../config/api';

const ResearchAgent: React.FC = () => {
  const [input, setInput] = useState('');
  const [showDirective, setShowDirective] = useState(false);
  const [directive, setDirective] = useState<string>('');
  const [question, setQuestion] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const { steps, isStreaming, isComplete, error, finalAnalysis, startResearch } = useResearchStream();

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    // Check for @ symbol to show directive suggestions
    const lastAtIndex = value.lastIndexOf('@');
    if (lastAtIndex !== -1) {
      const afterAt = value.slice(lastAtIndex + 1);
      const beforeSpace = afterAt.split(/\s/)[0];
      
      // Show suggestions if @ is at end or partial match
      if (beforeSpace.length === 0 || 'npd-research'.startsWith(beforeSpace.toLowerCase())) {
        setShowDirective(true);
      } else {
        setShowDirective(false);
      }
    } else {
      setShowDirective(false);
    }

    // Parse directive and question - match @npd-research followed by space and text
    const match = value.match(/@npd-research\s+(.+)/i);
    if (match) {
      setDirective('@npd-research');
      setQuestion(match[1].trim());
    } else {
      setDirective('');
      setQuestion('');
    }
  };

  const handleDirectiveSelect = () => {
    const currentText = input.replace(/@\w*$/, '@npd-research ');
    setInput(currentText);
    setDirective('@npd-research');
    setShowDirective(false);
    
    // Focus back on textarea
    document.getElementById('research-input')?.focus();
  };

  const handleSubmit = () => {
    if (question.trim() && !isStreaming) {
      startResearch(question, 'User');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  const getStepIcon = (status: StreamStep['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'loading':
        return <Loader className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return <Circle className="w-5 h-5 text-gray-300" />;
    }
  };

  const openReport = (url: string) => {
    window.open(`${API_BASE_URL}${url}`, '_blank');
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">NPD Research Agent</h1>

      {/* Input Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="relative">
          <textarea
            id="research-input"
            className={`w-full p-3 border rounded-lg resize-none font-mono text-sm transition-all ${
              directive === '@npd-research'
                ? 'border-green-500 ring-2 ring-green-200 focus:ring-green-500 focus:border-green-500'
                : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            }`}
            rows={3}
            placeholder="Type @npd-research followed by your question..."
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={isStreaming}
          />
          
          {/* Directive Suggestion */}
          {showDirective && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 w-64">
              <button
                className="w-full px-4 py-2 text-left hover:bg-blue-50 flex items-center"
                onClick={handleDirectiveSelect}
              >
                <span className="font-mono text-sm text-blue-600 font-semibold">@npd-research</span>
                <span className="ml-2 text-xs text-gray-500">Research Agent</span>
              </button>
            </div>
          )}
        </div>

        {/* Parsed Display */}
        {directive && (
          <div className="mt-2 flex items-center">
            <span className="px-2 py-1 bg-green-100 text-green-800 rounded font-mono text-sm font-semibold">
              {directive}
            </span>
            <span className="ml-2 text-gray-700">{question}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="mt-3 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={!question.trim() || isStreaming}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {isStreaming ? 'Researching...' : 'Start Research'}
          </button>
        </div>
      </div>

      {/* Progress Section */}
      {(isStreaming || isComplete || error) && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div
            className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between cursor-pointer"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            <h2 className="font-semibold text-gray-800">Research Progress</h2>
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </div>

          {/* Collapsible Content */}
          {!isCollapsed && (
            <div className="p-4">
              {/* Error */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800">
                  <p className="font-medium">Error</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {/* Steps */}
              <div className="space-y-3">
                {steps.map((step, index) => (
                  <div key={step.key} className="flex items-start">
                    <div className="flex-shrink-0 mt-0.5">
                      {getStepIcon(step.status)}
                    </div>
                    <div className="ml-3 flex-1">
                      <div className="flex items-center">
                        <span className={`font-medium ${
                          step.status === 'complete' ? 'text-gray-900' : 
                          step.status === 'loading' ? 'text-blue-600' : 
                          'text-gray-500'
                        }`}>
                          {step.label}
                        </span>
                        {step.status === 'loading' && (
                          <div className="ml-3 flex-1 max-w-xs">
                            <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-600 animate-pulse" style={{ width: '70%' }} />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {step.message && (
                        <p className="text-sm text-gray-600 mt-1">{step.message}</p>
                      )}

                      {/* Research Report Button */}
                      {step.key === 'report' && step.status === 'complete' && step.data?.url && (
                        <button
                          onClick={() => openReport(step.data.url)}
                          className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center transition"
                        >
                          View Research Report
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </button>
                      )}

                      {/* Show queries */}
                      {step.key === 'queries' && step.data && (
                        <div className="mt-2 space-y-1">
                          {step.data.map((query: string, idx: number) => (
                            <div key={idx} className="text-sm text-gray-600 pl-3 border-l-2 border-blue-300">
                              {idx + 1}. {query}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Final Analysis */}
              {isComplete && finalAnalysis && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">Final Analysis</h3>
                  <div className="text-sm text-gray-800 whitespace-pre-wrap">
                    {finalAnalysis}
                  </div>
                </div>
              )}

              {/* Completion Badge */}
              {isComplete && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-center">
                  <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <p className="text-green-800 font-medium">Research Complete!</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResearchAgent;
