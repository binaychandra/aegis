import { useState, useCallback } from 'react';
import { API_BASE_URL } from '../config/api';

export interface StreamEvent {
  event: 'start' | 'node_complete' | 'complete' | 'error';
  node?: string;
  message?: string;
  queries?: string[];
  sources_count?: number;
  report_file?: string;
  report_url?: string;
  products_count?: number;
  predictions_count?: number;
  analysis?: string;
  error?: string;
}

export interface StreamStep {
  key: string;
  label: string;
  status: 'pending' | 'loading' | 'complete';
  message?: string;
  data?: any;
}

export function useResearchStream() {
  const [steps, setSteps] = useState<StreamStep[]>([
    { key: 'queries', label: 'Search Queries', status: 'pending' },
    { key: 'research', label: 'Web Research', status: 'pending' },
    { key: 'report', label: 'Research Report Ready', status: 'pending' },
    { key: 'scenarios', label: 'Generated Product Scenarios', status: 'pending' },
    { key: 'predictions', label: 'Prediction Completed', status: 'pending' },
    { key: 'analysis', label: 'Analysing Prediction Results', status: 'pending' },
  ]);
  
  const [isStreaming, setIsStreaming] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finalAnalysis, setFinalAnalysis] = useState<string>('');

  const updateStep = useCallback((key: string, status: StreamStep['status'], message?: string, data?: any) => {
    setSteps(prev => prev.map(step => 
      step.key === key ? { ...step, status, message, data } : step
    ));
  }, []);

  const startResearch = useCallback((question: string, createdBy: string = 'User') => {
    // Reset state
    setSteps([
      { key: 'queries', label: 'Search Queries', status: 'pending' },
      { key: 'research', label: 'Web Research', status: 'pending' },
      { key: 'report', label: 'Research Report Ready', status: 'pending' },
      { key: 'scenarios', label: 'Generated Product Scenarios', status: 'pending' },
      { key: 'predictions', label: 'Prediction Completed', status: 'pending' },
      { key: 'analysis', label: 'Analysing Prediction Results', status: 'pending' },
    ]);
    setIsStreaming(true);
    setIsComplete(false);
    setError(null);
    setFinalAnalysis('');

    // Create EventSource for SSE
    const url = new URL(`${API_BASE_URL}/research/stream`);
    const eventSource = new EventSource(url.toString());

    // Send POST request to start stream
    fetch(`${API_BASE_URL}/research/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, created_by: createdBy })
    }).then(async response => {
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) return;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data: StreamEvent = JSON.parse(line.slice(6));

              if (data.event === 'start') {
                console.log('Research started');
              } else if (data.event === 'node_complete') {
                // Update steps based on node
                if (data.node === 'generate_queries') {
                  updateStep('queries', 'complete', data.message, data.queries);
                  updateStep('research', 'loading');
                } else if (data.node === 'web_research') {
                  updateStep('research', 'complete', data.message);
                  updateStep('report', 'loading');
                } else if (data.node === 'synthesize_answer') {
                  updateStep('report', 'complete', data.message, {
                    filename: data.report_file,
                    url: data.report_url
                  });
                  updateStep('scenarios', 'loading');
                } else if (data.node === 'generate_prediction_inputs') {
                  updateStep('scenarios', 'complete', data.message);
                  updateStep('predictions', 'loading');
                } else if (data.node === 'run_predictions') {
                  updateStep('predictions', 'complete', data.message);
                  updateStep('analysis', 'loading');
                } else if (data.node === 'analyze_predictions') {
                  updateStep('analysis', 'complete', data.message);
                  setFinalAnalysis(data.analysis || '');
                }
              } else if (data.event === 'complete') {
                setIsComplete(true);
                setIsStreaming(false);
              } else if (data.event === 'error') {
                setError(data.error || 'Unknown error');
                setIsStreaming(false);
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e);
            }
          }
        }
      }
    }).catch(err => {
      setError(err.message);
      setIsStreaming(false);
    });

    // Cleanup
    return () => {
      eventSource.close();
    };
  }, [updateStep]);

  return {
    steps,
    isStreaming,
    isComplete,
    error,
    finalAnalysis,
    startResearch
  };
}
