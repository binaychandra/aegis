import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookText,
  Calculator,
  FlaskConical,
  MessageSquareText,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import ArchitectureDiagram from '../components/docs/ArchitectureDiagram';
import SolutionArchitecture from '../components/docs/SolutionArchitecture';
import FlowExplorer from '../components/docs/FlowExplorer';
import { apiGroups, configVars, features, storage } from '../components/docs/docsContent';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'flows', label: 'Data flows' },
  { id: 'features', label: 'Features' },
  { id: 'data', label: 'Data & APIs' },
  { id: 'deployment', label: 'Deployment' },
] as const;

type TabId = (typeof tabs)[number]['id'];

const methodStyle: Record<string, string> = {
  GET: 'bg-mint/15 text-mint',
  POST: 'bg-gold/20 text-caramel',
  DELETE: 'bg-berry/15 text-berry',
};

const SectionTitle: React.FC<{ eyebrow: string; title: string; children?: React.ReactNode }> = ({ eyebrow, title, children }) => (
  <div className="mb-4">
    <div className="eyebrow mb-1">{eyebrow}</div>
    <h2 className="font-display text-2xl font-bold text-ink">{title}</h2>
    {children && <p className="text-muted mt-1 max-w-3xl">{children}</p>}
  </div>
);

const Overview: React.FC = () => {
  const stats = [
    ['4', 'Local forecast models', 'Biscuit, chocolate, cheese, gum & candy'],
    ['3', 'Chat modes', 'Research · Database · Documents'],
    ['2', 'External services', 'Azure OpenAI and Tavily'],
    ['1', 'Container', 'API and UI together on port 8000'],
  ];
  const capabilities = [
    { icon: Calculator, title: 'Predict demand', to: '/npd', text: 'Describe a new product and get a 12-month sell-in forecast with a retailer split and the most similar existing products. Models run locally in the backend.' },
    { icon: FlaskConical, title: 'Research the market', to: '/chat', text: 'The research agent searches the web, writes a cited report, proposes three product scenarios and forecasts each one, streaming progress as it goes.' },
    { icon: MessageSquareText, title: 'Ask your data and documents', to: '/knowledge-base', text: 'Upload documents to the Knowledge Base and ask questions with sources, or query the product database in plain English.' },
  ];
  const principles = [
    ['Predictions stay local', 'Forecasting uses pickled scikit-learn models and historical data inside the app. No model-serving service is called.'],
    ['Streaming everywhere', 'Chat and research answers are pushed to the browser as they are produced, using server-sent events.'],
    ['One deployable unit', 'The built React app is served by the same FastAPI process as the API, so there is no CORS or separate hosting to manage.'],
    ['Simple persistence', 'SQLite for structured data, ChromaDB for vectors and a folder for files, all under backend/storage.'],
  ];

  return (
    <div className="space-y-8">
      <div className="card p-6 md:p-8">
        <div className="eyebrow mb-1">What is Aegis?</div>
        <h2 className="font-display text-2xl font-bold text-ink">An intelligence platform for new product development</h2>
        <p className="text-muted mt-2 max-w-4xl leading-relaxed">
          Aegis helps confectionery teams decide which new products to launch. It combines demand forecasting,
          AI-assisted market research and conversational access to internal data and documents, so a concept can
          go from idea to evidence-backed forecast in one place.
        </p>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-6">
          {stats.map(([value, label, note]) => (
            <div key={label} className="rounded-xl bg-surface-2/70 border border-line p-4">
              <div className="font-display text-3xl font-bold text-caramel">{value}</div>
              <div className="font-semibold text-ink text-sm mt-1">{label}</div>
              <div className="text-xs text-muted mt-0.5">{note}</div>
            </div>
          ))}
        </div>
      </div>

      <section>
        <SectionTitle eyebrow="Capabilities" title="What you can do" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {capabilities.map(({ icon: Icon, title, text, to }) => (
            <div key={title} className="card card-hover p-5 flex flex-col">
              <div className="p-2.5 rounded-xl bg-gold-glow shadow-glow w-fit">
                <Icon className="w-5 h-5 text-[#2B1A12]" />
              </div>
              <h3 className="font-semibold text-ink text-lg mt-3">{title}</h3>
              <p className="text-sm text-muted mt-1 leading-relaxed flex-1">{text}</p>
              <Link to={to} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-caramel hover:underline">
                Open <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Design" title="Key principles" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {principles.map(([title, text]) => (
            <div key={title} className="card p-5">
              <h3 className="font-semibold text-ink">{title}</h3>
              <p className="text-sm text-muted mt-1 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const stack = [
  ['Frontend', 'React 19, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Chart.js, react-markdown'],
  ['Backend', 'FastAPI, Uvicorn, Pydantic, SQLAlchemy, SQLite'],
  ['AI & retrieval', 'Azure OpenAI, LangChain, LangGraph, ChromaDB, MarkItDown, Tavily'],
  ['Machine learning', 'scikit-learn Random Forest, pandas, cosine-similarity matching'],
];

const Architecture: React.FC = () => (
  <div className="space-y-8">
    <section>
      <SectionTitle eyebrow="Solution" title="Solution architecture">
        How code is delivered, how users reach the platform, and how the backend, ML service, database and agents
        work together.
      </SectionTitle>
      <SolutionArchitecture />
    </section>
    <section>
      <SectionTitle eyebrow="System" title="Runtime components">
        The running application in four layers. Each request flows down through the API to a service or agent, which
        reads or writes data and may call an external service.
      </SectionTitle>
      <ArchitectureDiagram />
    </section>
    <section>
      <SectionTitle eyebrow="Technology" title="Tech stack" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {stack.map(([area, tech]) => (
          <div key={area} className="card p-5">
            <div className="eyebrow mb-1">{area}</div>
            <p className="text-sm text-ink leading-relaxed">{tech}</p>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const Features: React.FC = () => (
  <section>
    <SectionTitle eyebrow="Product" title="Functionality by page">
      Where each capability lives in the app. Pages marked "Sample data" are interface prototypes that do not yet read from the backend.
    </SectionTitle>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {features.map((f) => (
        <div key={f.route} className="card p-5 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-ink text-lg">{f.name}</h3>
            <span className={`chip shrink-0 ${f.live ? 'bg-mint/15 text-mint' : 'bg-muted/15 text-muted'}`}>
              {f.live ? 'Live' : 'Prototype'}
            </span>
          </div>
          <code className="text-xs text-caramel mt-1 w-fit">{f.route}</code>
          <p className="text-sm text-muted mt-2 leading-relaxed flex-1">{f.description}</p>
          <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-3 text-xs">
            <span className="text-muted">{f.backedBy}</span>
            <Link to={f.route} className="inline-flex items-center gap-1 font-semibold text-caramel hover:underline shrink-0">
              Open <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  </section>
);

const DataAndApis: React.FC = () => (
  <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
    <section>
      <SectionTitle eyebrow="Persistence" title="Where data lives">
        Everything is stored under backend/storage (or /app/data for the database in Docker).
      </SectionTitle>
      <div className="card divide-y divide-line">
        {storage.map((s) => (
          <div key={s.name} className="p-4 flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
            <div className="sm:w-60 shrink-0">
              <code className="text-sm font-semibold text-ink break-words">{s.name}</code>
              <div className="text-[11px] uppercase tracking-wider text-caramel mt-0.5">{s.kind}</div>
            </div>
            <p className="text-sm text-muted leading-relaxed">{s.detail}</p>
          </div>
        ))}
      </div>
    </section>

    <section>
      <SectionTitle eyebrow="Interfaces" title="API endpoints">
        Interactive Swagger docs are available from the backend at <code className="text-ink">/docs</code>.
      </SectionTitle>
      <div className="space-y-4">
        {apiGroups.map((g) => (
          <div key={g.group} className="card overflow-hidden">
            <div className="px-4 py-2.5 bg-surface-2/70 border-b border-line text-sm font-semibold text-ink">{g.group}</div>
            <div className="divide-y divide-line">
              {g.items.map(([method, path, desc]) => (
                <div key={method + path} className="px-4 py-2.5 flex flex-col md:flex-row md:items-center gap-1 md:gap-3">
                  <div className="flex items-center gap-2 min-w-0 md:w-[22rem] shrink-0">
                    <span className={`chip !px-2 !py-0.5 text-[11px] ${methodStyle[method]}`}>{method}</span>
                    <code className="text-xs text-ink break-all">{path}</code>
                  </div>
                  <span className="text-sm text-muted">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const Deployment: React.FC = () => {
  const pipeline = [
    ['1', 'Build the UI', 'Vite compiles the React app to static files (frontend/dist).'],
    ['2', 'Package', 'A Python 3.12 image holds the backend, trained models, SQLite database and the built UI.'],
    ['3', 'Serve', 'Uvicorn runs app.main:app on port 8000, serving /api/*, /docs, /uploads and the single-page app.'],
  ];
  const run = [
    ['Local development', 'Backend: uvicorn app.main:app --reload --port 8000. Frontend: npm run dev (http://localhost:5173).'],
    ['Single container', 'docker build -t aegis . then run with --env-file backend/.env, publishing port 8000 and mounting volumes for /app/data and uploads.'],
    ['Docker Compose', 'docker compose up -d --build starts the API on :8000 and an nginx frontend on :3000 with persistent volumes.'],
    ['Azure', 'GitHub Actions builds and pushes the image to Azure Container Registry; run it on App Service with WEBSITES_PORT=8000 and mount Azure Files at /app/data to keep the database.'],
  ];

  return (
    <div className="space-y-8">
      <section>
        <SectionTitle eyebrow="Packaging" title="Single-container deployment">
          The root Dockerfile produces one image that contains both the API and the web app.
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pipeline.map(([n, title, text]) => (
            <div key={n} className="card p-5 flex gap-4">
              <span className="w-8 h-8 shrink-0 rounded-full bg-gold-glow text-[#2B1A12] text-sm font-bold flex items-center justify-center shadow-glow">{n}</span>
              <div>
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="text-sm text-muted mt-1 leading-relaxed">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <section>
          <SectionTitle eyebrow="Operations" title="Ways to run it" />
          <div className="card divide-y divide-line">
            {run.map(([name, text]) => (
              <div key={name} className="p-4">
                <div className="font-semibold text-ink text-sm">{name}</div>
                <p className="text-sm text-muted mt-1 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <SectionTitle eyebrow="Configuration" title="Environment variables">
            Set in backend/.env locally, or as application settings in Azure. Never commit this file.
          </SectionTitle>
          <div className="card divide-y divide-line">
            {configVars.map(([name, text]) => (
              <div key={name} className="p-4 flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                <code className="text-xs text-ink font-semibold sm:w-72 shrink-0 break-words">{name}</code>
                <p className="text-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const panels: Record<TabId, React.FC> = {
  overview: Overview,
  architecture: Architecture,
  flows: () => (
    <section>
      <SectionTitle eyebrow="Behaviour" title="How data moves">
        Pick a scenario to see each step, the layer that performs it and the endpoints involved.
      </SectionTitle>
      <FlowExplorer />
    </section>
  ),
  features: Features,
  data: DataAndApis,
  deployment: Deployment,
};

const DocumentationPage: React.FC = () => {
  const [tab, setTab] = useState<TabId>('overview');
  const Panel = panels[tab];

  return (
    <div className="flex-1 overflow-y-auto bg-canvas relative h-full w-full">
      <PageHeader
        eyebrow="Platform guide"
        title="Documentation"
        description="How Aegis is built, how data flows through it and what each part does"
        icon={BookText}
      >
        <div role="tablist" aria-label="Documentation sections" className="flex gap-2 overflow-x-auto -mb-1 pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                tab === t.id ? 'bg-gold-glow text-[#2B1A12] shadow-glow' : 'bg-surface border border-line text-muted hover:text-ink hover:bg-surface-2'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div key={tab} className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 animate-fade-in-up">
        <Panel />
      </div>
    </div>
  );
};

export default DocumentationPage;
