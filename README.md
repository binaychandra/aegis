# Aegis – NPD Intelligence Platform

Aegis is an AI-powered New Product Development (NPD) platform for confectionery. It combines:

- **Demand forecasting** – local Random Forest models predict monthly sell-in for a new product concept, split by retailer.
- **Research agent** – a LangGraph pipeline that searches the web (Tavily), writes a research report, proposes product scenarios and forecasts them.
- **Agentic chat** – three modes selected in the chat box: NPD Research, Database (natural-language SQL) and Documents (RAG over uploaded files).
- **Knowledge base** – upload PDFs/DOCX/PPTX/TXT or URLs, indexed into ChromaDB.
- **Dashboards** – NPD pipeline, product performance and analysis charts.
- **In-app documentation** – architecture, data flows, features, APIs and deployment notes at `/documentation` (sidebar → Documentation).

All model predictions run **locally** inside the backend using the pickled models in `backend/app/ml/artifacts/`. The only external services are OpenRouter (LLM + embeddings) and Tavily (web search).

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│ Frontend (React + TypeScript + Vite + Tailwind)              │
│ Dashboard | NPD forms & dashboard | Products | KB | Chat     │
└──────────────────────────────┬───────────────────────────────┘
                               │ REST / SSE streaming
┌──────────────────────────────▼───────────────────────────────┐
│ Backend (FastAPI, backend/app/main.py)                       │
│  api/routes: prediction  npd  research  llm                  │
│              rag  documents  analysis                        │
├──────────────┬──────────────┬──────────────┬─────────────────┤
│ ml/          │ agents/      │ agents/      │ agents/         │
│ (local RF    │ research_    │ sql_agent    │ rag_agent       │
│  models)     │ agent        │ (LangGraph)  │ (ChromaDB)      │
├──────────────┴──────────────┴──────────────┴─────────────────┤
│ storage/: SQLite (aegis_database.db) | ChromaDB | uploads/   │
└──────────────────────────────────────────────────────────────┘
          External: OpenRouter (GPT-4o, embeddings), Tavily
```

In production Nginx serves React and proxies same-origin requests to the private FastAPI service. See [Coolify deployment](#coolify-deployment).

---

## Repository layout

```
.
├── docker-compose.yml         # Coolify production stack
├── docker-compose.local.yml   # Optional loopback port for local use
├── backend/
│   ├── Dockerfile                 # Python API and trained models
│   ├── app/                       # Python package (run with `uvicorn app.main:app`)
│   │   ├── main.py                # FastAPI entry point (API + static frontend)
│   │   ├── dependencies.py        # Lazy RAG / LLM service singletons
│   │   ├── schemas.py             # Pydantic request/response models
│   │   ├── core/
│   │   │   ├── config.py          # Loads/validates .env settings
│   │   │   └── paths.py           # Shared filesystem paths (DB, storage, artifacts, frontend dist)
│   │   ├── db/
│   │   │   ├── init_db.py         # Creates SQLite tables on startup
│   │   │   ├── documents.py       # Knowledge-base document metadata (SQLite)
│   │   │   └── npd.py             # NPD inputs, predictions & similarity results (SQLite)
│   │   ├── api/routes/            # API routers
│   │   ├── llm/                   # OpenRouter wrapper, prompts
│   │   ├── agents/
│   │   │   ├── rag_agent/         # Document ingestion & retrieval (ChromaDB)
│   │   │   ├── research_agent/    # LangGraph research + prediction pipeline
│   │   │   └── sql_agent/         # Natural language → SQL over SQLite
│   │   ├── ml/
│   │   │   ├── predictor/         # Forecasting package (see "Demand forecasting")
│   │   │   ├── artifacts/         # Trained models, encoders, feature lists, metadata
│   │   │   └── utils.py           # SQLAlchemy engine for the SQLite DB
│   │   └── static/                # report-viewer.html
│   ├── config/npd-options.yaml    # NPD form options per market/category (used by research agent)
│   ├── datasets/                  # Raw / synthetic / processed source CSVs
│   ├── scripts/                   # run_prediction.py (CLI), sql_agent_example.py
│   ├── tests/                     # Smoke/integration scripts
│   ├── storage/                   # Runtime data, git-ignored: aegis_database.db, uploads/, chroma_rag_db/
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.tsx, main.tsx      # Router & entry point
    │   ├── layouts/               # Layout, NewSidebar, Header, ModeToggle
    │   ├── pages/                 # Routed pages (Dashboard, NPD, Products, Knowledge base, ...)
    │   ├── components/
    │   │   ├── chat/              # ChatArea, ResearchAgent
    │   │   ├── dashboard/         # Dashboard widgets & charts
    │   │   ├── npd/               # NPD form modal, product cards, product table, ...
    │   │   └── prediction/        # Prediction dashboard, charts, retailer cards, tables
    │   ├── hooks/                 # useResearchStream (SSE)
    │   ├── config/
    │   │   ├── api.ts             # API base URL
    │   │   └── npd-options.json   # NPD form options (mirrors backend/config/npd-options.yaml)
    │   └── types/                 # Shared TypeScript types
    ├── Dockerfile                 # nginx image used by docker-compose
    └── package.json
```

---

## Prerequisites

- Python 3.13
- Node.js 24
- OpenRouter API key for chat and document embeddings
- Tavily API key (research agent)
- Docker (optional, for container builds)

---

## Configuration

Copy the template and fill in your values:

```powershell
cd backend
Copy-Item .env.example .env
```

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENROUTER_API_KEY` | Required for chat and embeddings | – |
| `OPENROUTER_MODEL` | Chat model ID | `openai/gpt-4o` |
| `OPENROUTER_EMBEDDING_MODEL` | Embedding model ID | `openai/text-embedding-3-small` |
| `TAVILY_API_KEY` | Tavily web-search key (research agent) | – |
| `API_BASE_URL` | URL the research agent uses to call `/api/predict` | `http://localhost:8000` |
| `RAG_PERSIST_DIRECTORY` | ChromaDB folder (relative paths resolve against `backend/`) | `./storage/chroma_rag_db` |
| `RAG_UPLOADS_DIRECTORY` | Uploaded files folder | `./storage/uploads` |
| `RAG_CHUNK_SIZE` / `RAG_OVERLAP_SIZE` | Chunking (tokens) | `400` / `50` |
| `RAG_USE_OPENAI_EMBEDDINGS` | Use OpenRouter embeddings | `true` |
| `ENVIRONMENT`, `DEBUG` | App mode flags | `development`, `true` |

Frontend: `frontend/.env.development` sets `VITE_API_BASE_URL=http://localhost:8000`. In production it is empty, so the UI calls the same origin.

> Never commit `backend/.env`. In Coolify, set secrets as runtime variables on the Compose resource.

---

## Running locally

**Backend** (http://localhost:8000, Swagger at `/docs`):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

On startup `app/db/init_db.py` creates any missing tables in `backend/storage/aegis_database.db`. The database must already contain the `demand_forecasting_final` table (historical data used for similarity matching) and the product tables queried by the SQL agent.

**Frontend** (http://localhost:5173):

```powershell
cd frontend
npm install
npm run dev
```

Other scripts: `npm run build` (outputs `frontend/dist`), `npm run lint`, `npm run preview`.

If `frontend/dist` exists, the backend also serves the built UI at http://localhost:8000.

---

## Demand forecasting (local ML)

Four category-specific Random Forest models live in `backend/app/ml/artifacts/`:

| UI category | Code | Files |
|-------------|------|-------|
| BISCUIT | `EUBI` | `rf_model_eubi.pkl`, `label_encoders_eubi.pkl`, `features_eubi.json`, `model_metadata_eubi.json` |
| CHOCOLATE | `EUCH` | `..._euch.*` |
| CHEESE | `EUCO` | `..._euco.*` |
| GUM_AND_CANDY | `EUGC` | `..._eugc.*` |

The `app/ml/predictor` package:

- `base.py` – `BasePredictor`: loads the model/encoders and builds the feature frame.
- `data_loader.py` – `DataLoader`: reads `demand_forecasting_final` from SQLite.
- `similarity.py` – `SimilarityEngine`: finds similar historical products (cosine similarity) to fill in missing distribution metrics.
- `forecast.py` – `ForecastGenerator`: builds 52 weekly predictions and aggregates them to months.
- `predict_api.py` – `predict_demand(category, input_data, forecast_type='single'|'weekly'|'monthly')`, the single entry point.

Monthly results include a retailer split (Tesco, Sainsbury's, Asda, Morrisons, Others) and the similar products used.

```python
from app.ml.predictor import predict_demand

result = predict_demand(category="EUCH", input_data={...}, forecast_type="monthly")
```

CLI and smoke test (run from `backend/`):

```powershell
python -m scripts.run_prediction --category EUBI --input input.json --type monthly --output results.csv --format csv
python -m tests.test_prediction
```

---

## Agents

**Research agent** (`app/agents/research_agent`), exposed via `POST /api/research` and `POST /api/research/stream` (SSE). It runs these steps:
1. Generate search queries.
2. Search the web with Tavily.
3. Synthesise a report with citations.
4. Generate three product configurations from `config/npd-options.yaml`.
5. Call `/api/predict` to forecast them.
6. Compare and analyse the results.

**SQL agent** (`app/agents/sql_agent`) is a LangGraph agent. It turns natural-language questions into validated SQL against the SQLite database and explains the results.

**RAG agent** (`app/agents/rag_agent`) extracts text with MarkItDown, chunks it, embeds it and stores it in ChromaDB, then retrieves context for answers.

**Chat modes** (frontend `components/chat/ChatArea.tsx`; Agent Mode must be on in the sidebar):

| Mode | Endpoint |
|------|----------|
| NPD Research | `/api/research/stream` |
| Database | `/api/llm/database/answer/stream` |
| Documents | `/api/llm/answer/stream` with `use_rag=true` |

---

## API reference

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/predict` | Forecast a list of products and save the results to SQLite |
| POST | `/api/predict/single` | Forecast one product (handy in Swagger) |
| GET | `/api/npd/{npd_id}` | Full NPD record (input, predictions, similar products) |
| GET | `/api/npd/products/all` | All saved NPD products |
| POST | `/api/npd/products/delete` | Delete NPD products and related data |
| POST | `/api/research` | Run the research agent (blocking) |
| POST | `/api/research/stream` | Run the research agent with SSE progress |
| GET | `/api/research/health` | Research agent configuration check |
| POST | `/api/llm/answer` | LLM answer (optional RAG) |
| POST | `/api/llm/answer/stream` | Streaming LLM answer (optional RAG) |
| POST | `/api/llm/database/answer/stream` | Streaming SQL-agent answer |
| POST | `/api/rag/upload` | Upload and index a file |
| POST | `/api/rag/upload/url` | Index a web page |
| POST | `/api/rag/query` | Semantic search |
| GET | `/api/rag/stats`, `/api/rag/collections`, `/api/rag/files`, `/api/rag/files/{filename}` | Vector store info |
| GET | `/api/documents` | Knowledge-base document list |
| DELETE | `/api/documents/{document_id}` | Delete a document |
| GET | `/api/analysis/chart-data`, `/api/analysis/chart-data/summary` | Chart data for the analysis views |
| GET | `/report/{filename}` | View a generated research report |

Static mounts: `/uploads/*` (uploaded files) and `/static/*` (report viewer).

---

## Data storage

SQLite database `aegis_database.db`: in `backend/storage/` locally, `/app/data/` in Docker.

| Table | Contents |
|-------|----------|
| `npd_input` | Product concept inputs (`npd_id = {product_id}_{timestamp}`, created by `User` or `Agent`) |
| `npd_prediction_output` | One row per forecast month, with the retailer split and total |
| `npd_similarity_details` | Similar historical products used for the forecast |
| `documents` | Knowledge-base file metadata |
| `demand_forecasting_final` + product tables | Historical data for forecasting and the SQL agent (pre-populated) |

Vector embeddings live in ChromaDB (`RAG_PERSIST_DIRECTORY`). Uploaded files and generated research reports go to `backend/storage/uploads/`.

---

## Coolify deployment

1. Create an application from this Git repository. Choose the **Docker Compose** build pack, repository root as base directory and `/docker-compose.yml` as the Compose file. The two Dockerfiles use their own build contexts. Use a current Docker Engine (25+) and Compose (2.20.2+) for health-check start intervals.
2. Assign the domain to **frontend** only, e.g. `https://aegis.example.com:8080`. Coolify routes HTTPS to the internal Nginx port. Keep **backend** private. Neither service publishes a host port. See [Coolify Compose routing](https://coolify.io/docs/knowledge-base/docker/compose).
3. Set runtime variables `OPENROUTER_API_KEY` for chat and embeddings and `TAVILY_API_KEY` for NPD Research. To match a local chat model, copy its `OPENROUTER_MODEL` ID as well. Defaults are `openai/gpt-4o` and `OPENROUTER_EMBEDDING_MODEL=openai/text-embedding-3-small`. Keep secrets out of build arguments. The UI uses relative URLs.
4. **Restrict access before exposing the domain.** Aegis has no built-in sign-in. Use a private network or an authenticated access proxy for the entire site, including uploads, API routes and paid agent calls.
5. Deploy one instance of each service. Check `/healthz` for Nginx and `/api/health` for the API. On an empty volume the API returns `"forecast_history": false`. Import the history below before using prediction or database chat.

### First deployment only

The Git checkout includes the trained models. Historical data must come from a trusted Aegis SQLite database. If you already have a current `backend/storage/aegis-history.db`, skip the export. Otherwise, from the repository root on the machine containing `backend/storage/aegis_database.db`, generate a private, history-only database using the backend Python environment.

```sh
(cd backend && .venv/bin/python -m scripts.export_history)
```

This creates `backend/storage/aegis-history.db` and refuses to overwrite an existing export. The export omits uploads, vector data, document records and previous NPD predictions. Keep it private. Find the backend container name in Coolify or with `docker ps` on the deployment host. Replace the host and container name below. Run from the local repository root with SSH access to Docker on that host.

```sh
ssh deploy@your-server 'docker exec -i BACKEND_CONTAINER python -m scripts.import_history' \
  < backend/storage/aegis-history.db
```

The importer streams the backup to temporary storage, copies the historical tables in one transaction, creates a category index and refuses to replace existing tables. Allow space for both the backup and the new database. Confirm `/api/health` shows `"forecast_history": true`. Import before first use of the SQL agent, which caches its schema. Redeploy the backend if that agent was already used.

### Local Compose

From the repository root, use the local override to bind the frontend only to localhost. The second command is needed once per fresh volume, after generating the export above.

```sh
docker compose --env-file backend/.env -f docker-compose.yml -f docker-compose.local.yml up -d --build --wait
docker compose -f docker-compose.yml -f docker-compose.local.yml exec -T backend python -m scripts.import_history < backend/storage/aegis-history.db
curl -fsS http://127.0.0.1:3000/api/health
```

Open http://127.0.0.1:3000. Set `AEGIS_PORT` to change the local port. Stop with `docker compose -f docker-compose.yml -f docker-compose.local.yml down`. Keep the volumes when stopping or redeploying.

### Operations and sizing

| Volume | Container path | Contents |
|---|---|---|
| `sqlite_data` | `/app/data` | Forecast history, products and metadata |
| `uploads_data` | `/app/backend/storage/uploads` | Uploaded files and research reports |
| `chroma_data` | `/app/backend/storage/chroma_rag_db` | Vector collections |

Back up all three volumes together with writes paused. The history export alone cannot restore the application. The backend runs as UID 10001 and requires write access to these paths. Nginx runs unprivileged, accepts uploads up to 50 MiB and allows 600 seconds between upstream reads for long research requests.

Use one Uvicorn worker with local SQLite and embedded Chroma. Heavy libraries load on first use, so cold requests take longer. Monitor memory during concurrent forecasts and document indexing before setting resource limits. The backend image pins direct dependencies, including scikit-learn 1.7.2 for compatibility with the saved forests.

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Chat or embeddings fail | Check `OPENROUTER_API_KEY` and model IDs in `backend/.env` |
| Prediction errors about missing table | Make sure `aegis_database.db` contains `demand_forecasting_final` |
| Research agent SSL errors (corporate proxy) | Use `truststore` alone and install your organization’s CA in the image if needed. |
| UI not loading from the backend | For Compose use the frontend domain. For standalone Uvicorn run `npm run build` in `frontend/` first. |
| CORS errors | Add your origin to `allow_origins` in `backend/app/main.py` |
