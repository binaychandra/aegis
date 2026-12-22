import React, { useState } from 'react';
import { flows, layerStyle, type Layer } from './docsContent';

const legend: Layer[] = ['Frontend', 'API', 'Agent', 'ML', 'Data', 'External'];

const FlowExplorer: React.FC = () => {
  const [activeId, setActiveId] = useState(flows[0].id);
  const flow = flows.find((f) => f.id === activeId) ?? flows[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)] gap-6">
      <div role="tablist" aria-label="Data flows" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 content-start">
        {flows.map(({ id, name, icon: Icon, trigger }) => {
          const active = id === activeId;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(id)}
              className={`text-left rounded-xl border p-3 transition-colors ${
                active ? 'bg-gold/15 border-gold/50 shadow-card' : 'bg-surface border-line hover:bg-surface-2'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-caramel' : 'text-muted'}`} />
                <span className="font-semibold text-sm text-ink">{name}</span>
              </div>
              <p className="text-xs text-muted mt-1">{trigger}</p>
            </button>
          );
        })}
      </div>

      <article className="card p-5 md:p-6 min-w-0" key={flow.id}>
        <h3 className="font-display text-xl font-bold text-ink">{flow.name}</h3>
        <p className="text-muted mt-1">{flow.summary}</p>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <div>
            <span className="eyebrow mr-2">Starts at</span>
            <span className="text-ink">{flow.trigger}</span>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {flow.endpoints.map((e) => (
            <code key={e} className="text-xs px-2 py-1 rounded-md bg-surface-2 border border-line text-ink">{e}</code>
          ))}
        </div>

        <ol className="mt-6 space-y-4">
          {flow.steps.map((step, i) => (
            <li key={step.title} className="relative flex gap-4">
              {i < flow.steps.length - 1 && (
                <span className="absolute left-4 top-9 -bottom-4 w-px bg-line" aria-hidden />
              )}
              <span className="relative z-10 w-8 h-8 shrink-0 rounded-full bg-gold-glow text-[#2B1A12] text-sm font-bold flex items-center justify-center shadow-glow">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-ink">{step.title}</h4>
                  <span className={`chip border ${layerStyle[step.layer]}`}>{step.layer}</span>
                </div>
                <p className="text-sm text-muted mt-0.5 leading-relaxed">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-xl bg-mint/10 border border-mint/25 px-4 py-3 text-sm">
          <span className="font-semibold text-mint mr-2">Result</span>
          <span className="text-ink">{flow.result}</span>
        </div>

        <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>Layers:</span>
          {legend.map((l) => (
            <span key={l} className={`chip border ${layerStyle[l]}`}>{l}</span>
          ))}
        </div>
      </article>
    </div>
  );
};

export default FlowExplorer;
