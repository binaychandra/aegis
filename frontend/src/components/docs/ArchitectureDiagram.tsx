import React from 'react';
import {
  ArrowDownUp,
  BookOpen,
  Boxes,
  Cloud,
  Cpu,
  Database,
  FileSearch,
  FlaskConical,
  FolderOpen,
  Globe,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Package,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { layerStyle, type Layer } from './docsContent';

interface Node {
  icon: LucideIcon;
  name: string;
  note: string;
  external?: boolean;
}

interface Tier {
  layer: Layer;
  title: string;
  subtitle: string;
  cols: string;
  nodes: Node[];
  link?: string;
}

const tiers: Tier[] = [
  {
    layer: 'Frontend',
    title: 'Frontend',
    subtitle: 'React 19 · TypeScript · Vite · Tailwind',
    cols: 'xl:grid-cols-5',
    link: 'REST + server-sent events (JSON over HTTP)',
    nodes: [
      { icon: LayoutDashboard, name: 'Dashboard', note: 'KPIs & charts' },
      { icon: Package, name: 'Products', note: 'Catalogue & reviews' },
      { icon: Layers, name: 'NPD', note: 'Forms, forecasts, saved products' },
      { icon: MessageSquare, name: 'Chat', note: 'Research · Database · Documents' },
      { icon: BookOpen, name: 'Knowledge Base', note: 'Upload & manage documents' },
    ],
  },
  {
    layer: 'API',
    title: 'API',
    subtitle: 'FastAPI · Uvicorn · Pydantic (app/main.py)',
    cols: 'xl:grid-cols-6',
    link: 'In-process Python calls',
    nodes: [
      { icon: Cpu, name: '/api/predict', note: 'Forecasting' },
      { icon: Layers, name: '/api/npd', note: 'Saved NPD data' },
      { icon: FlaskConical, name: '/api/research', note: 'Research (SSE)' },
      { icon: Sparkles, name: '/api/llm', note: 'Chat answers (SSE)' },
      { icon: FileSearch, name: '/api/rag', note: 'Ingest & search' },
      { icon: BookOpen, name: '/api/documents', note: 'Document list' },
    ],
  },
  {
    layer: 'Agent',
    title: 'Services & agents',
    subtitle: 'LangChain · LangGraph · scikit-learn',
    cols: 'xl:grid-cols-5',
    link: 'Reads and writes',
    nodes: [
      { icon: Cpu, name: 'ML predictor', note: '4 local Random Forest models + similarity matching' },
      { icon: FlaskConical, name: 'Research agent', note: 'LangGraph · queries → search → report → scenarios → forecast' },
      { icon: Database, name: 'SQL agent', note: 'LangGraph · schema → query → check → run' },
      { icon: FileSearch, name: 'RAG service', note: 'Extract · chunk · embed · retrieve' },
      { icon: Sparkles, name: 'LLM service', note: 'Prompts & streaming' },
    ],
  },
  {
    layer: 'Data',
    title: 'Data & external services',
    subtitle: 'Local storage inside the container, two outside APIs',
    cols: 'xl:grid-cols-5',
    nodes: [
      { icon: Database, name: 'SQLite', note: 'aegis_database.db' },
      { icon: Boxes, name: 'ChromaDB', note: 'Document vectors' },
      { icon: FolderOpen, name: 'File storage', note: 'Uploads & reports' },
      { icon: Cloud, name: 'Azure OpenAI', note: 'Chat & embeddings', external: true },
      { icon: Globe, name: 'Tavily', note: 'Web search', external: true },
    ],
  },
];

const ArchitectureDiagram: React.FC = () => (
  <div className="space-y-2">
    {tiers.map((tier, ti) => (
      <React.Fragment key={tier.title}>
        <section className="card p-4 md:p-5">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className={`chip border ${layerStyle[tier.layer]}`}>{tier.title}</span>
            <span className="text-xs text-muted">{tier.subtitle}</span>
          </div>
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${tier.cols} gap-3`}>
            {tier.nodes.map(({ icon: Icon, name, note, external }) => (
              <div
                key={name}
                className={`rounded-xl border p-3 bg-surface-2/60 ${external ? 'border-dashed border-muted/50' : 'border-line'}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="w-4 h-4 text-caramel shrink-0" />
                  <span className="font-semibold text-ink text-sm truncate">{name}</span>
                </div>
                <p className="text-xs text-muted mt-1 leading-relaxed">{note}</p>
              </div>
            ))}
          </div>
        </section>
        {tier.link && ti < tiers.length - 1 && (
          <div className="flex items-center justify-center gap-2 text-xs text-muted py-1" aria-hidden>
            <span className="h-4 w-px bg-line" />
            <ArrowDownUp className="w-3.5 h-3.5" />
            <span>{tier.link}</span>
            <span className="h-4 w-px bg-line" />
          </div>
        )}
      </React.Fragment>
    ))}
    <p className="text-xs text-muted pt-2">
      Dashed boxes are services outside the container. Demand forecasts never leave the backend; only chat,
      research and embeddings call Azure OpenAI or Tavily.
    </p>
  </div>
);

export default ArchitectureDiagram;
