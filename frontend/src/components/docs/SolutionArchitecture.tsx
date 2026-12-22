import React, { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { diagramDifferences, solutionStages } from './docsContent';

const IMAGE_SRC = '/aegis_architecture.png';
const IMAGE_ALT =
  'Aegis solution architecture: delivery pipeline, React front end, FastAPI backend, dashboarding and ML services, database layer, agent orchestrator with database, deep research and RAG agents, and LLM service.';

const SolutionArchitecture: React.FC = () => {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoomed(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  return (
    <div className="space-y-6">
      <figure className="card p-3 md:p-4">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="group relative block w-full rounded-xl bg-white overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel/50"
          aria-label="Enlarge architecture diagram"
        >
          <img src={IMAGE_SRC} alt={IMAGE_ALT} className="block w-full h-auto" />
          <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-sidebar/80 text-sidebar-ink text-xs font-semibold px-3 py-1.5 opacity-90 group-hover:opacity-100">
            <Maximize2 className="w-3.5 h-3.5" /> Enlarge
          </span>
        </button>
        <figcaption className="text-xs text-muted mt-3 px-1">
          End-to-end solution architecture. Click the diagram to enlarge it; the notes below follow it from the delivery
          pipeline on the top row, through the front end and backend, to the agents and the LLM service.
        </figcaption>
      </figure>

      <div>
        <div className="eyebrow mb-1">Walkthrough</div>
        <h3 className="font-display text-xl font-bold text-ink">Reading the diagram</h3>
        <p className="text-muted mt-1 max-w-3xl">
          Each card describes one region of the diagram and how it is realised in the current build.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {solutionStages.map((s, i) => (
          <article key={s.title} className="card p-5 flex flex-col">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 shrink-0 rounded-full bg-gold-glow text-[#2B1A12] text-xs font-bold flex items-center justify-center shadow-glow">
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="eyebrow">{s.area}</div>
                <h4 className="font-semibold text-ink leading-tight">{s.title}</h4>
              </div>
            </div>
            <p className="text-sm text-muted mt-3 leading-relaxed flex-1">{s.description}</p>
            <div className="mt-3 rounded-lg bg-surface-2/70 border border-line px-3 py-2 text-xs leading-relaxed">
              <span className="font-semibold text-caramel mr-1">In this build:</span>
              <span className="text-ink">{s.inBuild}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="card p-5 md:p-6 border-gold/40">
        <h3 className="font-semibold text-ink">Diagram versus current build</h3>
        <p className="text-sm text-muted mt-1">
          The diagram describes the target solution. These are the places where the running application differs.
        </p>
        <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          {diagramDifferences.map(([term, text]) => (
            <div key={term}>
              <dt className="text-sm font-semibold text-ink">{term}</dt>
              <dd className="text-sm text-muted leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
      </div>

      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Architecture diagram"
          className="fixed inset-0 z-50 bg-black/75 flex flex-col"
          onClick={() => setZoomed(false)}
        >
          <div className="flex items-center justify-between px-5 py-3 text-sidebar-ink shrink-0">
            <span className="text-sm font-semibold">Aegis solution architecture</span>
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-sm font-semibold"
            >
              <X className="w-4 h-4" /> Close
            </button>
          </div>
          <div className="flex-1 overflow-auto px-5 pb-5">
            <img
              src={IMAGE_SRC}
              alt={IMAGE_ALT}
              onClick={(e) => e.stopPropagation()}
              className="block max-w-none w-[1800px] h-auto bg-white rounded-lg mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SolutionArchitecture;
