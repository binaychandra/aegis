import {
  Calculator,
  Database,
  FileUp,
  FlaskConical,
  MessageSquareText,
  type LucideIcon,
} from 'lucide-react';

export type Layer = 'Frontend' | 'API' | 'Agent' | 'ML' | 'Data' | 'External';

export const layerStyle: Record<Layer, string> = {
  Frontend: 'bg-caramel/15 text-caramel border-caramel/30',
  API: 'bg-gold/20 text-caramel border-gold/40',
  Agent: 'bg-berry/15 text-berry border-berry/30',
  ML: 'bg-mint/15 text-mint border-mint/30',
  Data: 'bg-cocoa/15 text-cocoa border-cocoa/30',
  External: 'bg-muted/15 text-muted border-muted/30',
};

export interface FlowStep {
  title: string;
  detail: string;
  layer: Layer;
}

export interface Flow {
  id: string;
  name: string;
  icon: LucideIcon;
  summary: string;
  trigger: string;
  endpoints: string[];
  steps: FlowStep[];
  result: string;
}

export const flows: Flow[] = [
  {
    id: 'forecast',
    name: 'Demand forecast',
    icon: Calculator,
    summary: 'Turns a new product concept into a 12-month sell-in forecast using local machine-learning models.',
    trigger: 'NPD Section → New product form → Submit',
    endpoints: ['POST /api/predict', 'GET /api/npd/products/all', 'GET /api/npd/{id}'],
    steps: [
      { layer: 'Frontend', title: 'Describe the product', detail: 'The user fills in category, country, range, segment, flavour, weight, price and launch date. Dropdown values come from npd-options.json.' },
      { layer: 'API', title: 'Submit and map category', detail: 'The products are posted to /api/predict. Each UI category is mapped to a model: Biscuit → EUBI, Chocolate → EUCH, Cheese → EUCO, Gum & Candy → EUGC.' },
      { layer: 'ML', title: 'Find similar products', detail: 'Cosine similarity against the historical demand_forecasting_final table finds comparable products and fills in missing distribution metrics.' },
      { layer: 'ML', title: 'Forecast', detail: "The category Random Forest model predicts 52 weeks of sell-in, aggregated to months, then allocated across Tesco, Sainsbury's, Asda, Morrisons and Others (indicative split)." },
      { layer: 'Data', title: 'Save', detail: 'Inputs, monthly predictions and similar products are stored in SQLite (npd_input, npd_prediction_output, npd_similarity_details).' },
      { layer: 'Frontend', title: 'Review', detail: 'The NPD dashboard lists saved products and opens charts, retailer cards and the similar-product table for each one.' },
    ],
    result: 'Monthly forecast, retailer split and similar products, saved against an NPD id.',
  },
  {
    id: 'research',
    name: 'NPD research',
    icon: FlaskConical,
    summary: 'An agent that researches the market on the web, proposes product scenarios and forecasts them.',
    trigger: 'Chat → NPD Research mode → ask a question',
    endpoints: ['POST /api/research/stream (SSE)'],
    steps: [
      { layer: 'Agent', title: 'Plan searches', detail: 'The LLM turns the question into a few diverse web-search queries.' },
      { layer: 'External', title: 'Search the web', detail: 'Tavily returns pages and images for each query.' },
      { layer: 'Agent', title: 'Write the report', detail: 'Azure OpenAI synthesises a cited markdown report, saved to uploads/ and viewable at /report/{file}.' },
      { layer: 'Agent', title: 'Propose scenarios', detail: 'Three product configurations are generated, constrained to the allowed options in npd-options.yaml.' },
      { layer: 'ML', title: 'Forecast scenarios', detail: 'Each scenario runs through the same local predictor and is saved to SQLite as created by "Agent".' },
      { layer: 'Frontend', title: 'Stream progress', detail: 'Each step is pushed to the chat as a server-sent event; the closing analysis is streamed line by line.' },
    ],
    result: 'A research report, three forecast scenarios and a comparative analysis.',
  },
  {
    id: 'docs',
    name: 'Document Q&A (RAG)',
    icon: MessageSquareText,
    summary: 'Answers questions using only what has been uploaded to the Knowledge Base, with sources.',
    trigger: 'Chat → Documents mode (also the fallback mode)',
    endpoints: ['POST /api/llm/answer/stream (SSE)'],
    steps: [
      { layer: 'Frontend', title: 'Ask a question', detail: 'The chat posts the question with use_rag = true and collection = documents.' },
      { layer: 'Data', title: 'Retrieve context', detail: 'The question is embedded and the closest chunks are fetched from ChromaDB (up to 7).' },
      { layer: 'API', title: 'Build the prompt', detail: 'Chunks and their sources are inserted into the RAG prompt. With no matches, it falls back to a general answer.' },
      { layer: 'External', title: 'Generate', detail: 'Azure OpenAI streams the answer token by token.' },
      { layer: 'Frontend', title: 'Render', detail: 'Markdown is rendered live as chunks arrive; the cited sources are sent first.' },
    ],
    result: 'A streamed, source-grounded answer.',
  },
  {
    id: 'database',
    name: 'Database Q&A',
    icon: Database,
    summary: 'Lets users ask questions about product and sales data in plain English.',
    trigger: 'Chat → Database mode',
    endpoints: ['POST /api/llm/database/answer/stream (SSE)'],
    steps: [
      { layer: 'Agent', title: 'Inspect the schema', detail: 'The SQL agent lists the SQLite tables and loads the relevant table schemas.' },
      { layer: 'External', title: 'Write the query', detail: 'Azure OpenAI drafts a read-only SQL query (limited to 50 rows by default).' },
      { layer: 'Agent', title: 'Check and run', detail: 'A second LLM pass reviews the query for common mistakes, then it executes against SQLite.' },
      { layer: 'Agent', title: 'Explain', detail: 'The result is turned into a plain-language answer; the agent is reused between questions.' },
      { layer: 'Frontend', title: 'Stream', detail: 'The finished answer is streamed to the chat in small chunks.' },
    ],
    result: 'A natural-language answer backed by a validated SQL query.',
  },
  {
    id: 'ingest',
    name: 'Knowledge Base ingestion',
    icon: FileUp,
    summary: 'Makes files and web pages searchable for Document Q&A.',
    trigger: 'Knowledge Base → Upload file or Add URL',
    endpoints: ['POST /api/rag/upload', 'POST /api/rag/upload/url', 'GET /api/documents', 'DELETE /api/documents/{id}'],
    steps: [
      { layer: 'Frontend', title: 'Upload', detail: 'A PDF, DOCX, PPTX or text file (or a URL) is sent with a target collection.' },
      { layer: 'API', title: 'Extract text', detail: 'MarkItDown converts the file or web page to markdown text.' },
      { layer: 'API', title: 'Chunk', detail: 'Text is split by paragraph, then sentence, into ~400-token chunks with a 50-token overlap.' },
      { layer: 'External', title: 'Embed', detail: 'Azure OpenAI creates an embedding per chunk (text-embedding-3-small).' },
      { layer: 'Data', title: 'Store', detail: 'Vectors go to ChromaDB, the original file to uploads/, and its metadata to the SQLite documents table.' },
    ],
    result: 'The document appears in the Knowledge Base and is available to chat.',
  },
];

export interface SolutionStage {
  area: string;
  title: string;
  description: string;
  inBuild: string;
}

export const solutionStages: SolutionStage[] = [
  {
    area: 'Top row',
    title: 'Delivery pipeline',
    description: 'Developers push code to GitHub. GitHub Actions builds a Docker image, which is deployed to Azure App Service.',
    inBuild: 'The workflow in .github/workflows builds the root Dockerfile and pushes the image to Azure Container Registry; App Service runs that image on port 8000.',
  },
  {
    area: 'Left',
    title: 'Users and React front end',
    description: 'Business users (and developers) work in one React app: Analytics Dashboard, Demand Forecasting, Product Details and Agent Mode. It exchanges JSON with the backend.',
    inBuild: 'Dashboard, NPD (forecasting), Products and the Agent Mode chat. Responses from the chat and research agent stream as server-sent events.',
  },
  {
    area: 'Centre',
    title: 'Backend layer',
    description: 'A FastAPI service behind an ASGI gateway receives every request and routes it to the dashboarding service, the ML service or the agent orchestrator. scikit-learn provides the modelling.',
    inBuild: 'FastAPI served by Uvicorn (app/main.py) with routers for predict, npd, research, llm, rag, documents and analysis.',
  },
  {
    area: 'Top right',
    title: 'Dashboarding service',
    description: 'Data analysis feeds the product-details views that back the dashboard.',
    inBuild: 'An /api/analysis endpoint exists, but the Dashboard and Products pages currently show sample data.',
  },
  {
    area: 'Middle right',
    title: 'ML service',
    description: 'Training data is prepared as views, cleaned, and used to train a forecasting model. The model produces demand forecasts for the dashboard and for the agents.',
    inBuild: 'Training happens offline. Four trained Random Forest models (one per category) are shipped in app/ml/artifacts and run inside the API process, together with similarity matching on the historical data.',
  },
  {
    area: 'Centre right',
    title: 'Database layer',
    description: 'The shared store that the ML service reads training and history data from, that the database agent queries, and where forecast results are kept.',
    inBuild: 'A SQLite file (aegis_database.db) plays this role instead of a PostgreSQL server, so there is nothing separate to run.',
  },
  {
    area: 'Bottom',
    title: 'Agent orchestrator',
    description: 'LangGraph and LangChain coordinate three agents, using Azure OpenAI for reasoning and ChromaDB for retrieval. The user picks which one to talk to.',
    inBuild: 'Chat modes: NPD Research, Database and Documents. They run as separate LangGraph pipelines inside the backend.',
  },
  {
    area: 'Bottom · row 1',
    title: 'Database agent',
    description: 'Takes a question, processes it, forms a correct query and executes it against the database layer, then explains the result.',
    inBuild: 'SQL agent: lists tables, loads schema, drafts a read-only query, checks it, runs it against SQLite.',
  },
  {
    area: 'Bottom · row 2',
    title: 'Deep research agent',
    description: 'Interprets the question, generates search queries, searches the web, designs candidate new products and forecasts them with the ML service.',
    inBuild: 'Six-step pipeline using Tavily for search and the local predictor for forecasts; results are saved as NPD records.',
  },
  {
    area: 'Bottom · row 3',
    title: 'RAG agent',
    description: 'Ingests PDFs and other documents by chunking and embedding them into a vector store, then retrieves relevant chunks to ground answers.',
    inBuild: 'MarkItDown extraction, ~400-token chunks, Azure OpenAI embeddings, ChromaDB storage; answers cite their sources.',
  },
  {
    area: 'Far right',
    title: 'LLM service',
    description: 'The language-model platform that the agents call for reasoning, generation and embeddings.',
    inBuild: 'Azure OpenAI (chat and embeddings). Microsoft Fabric appears in the diagram but is not used by the code.',
  },
];

export const diagramDifferences = [
  ['Database', 'The diagram shows a PostgreSQL server. The current build uses a SQLite file with the same role.'],
  ['LLM platform', 'The diagram lists Microsoft Fabric next to Azure OpenAI. Only Azure OpenAI is called today.'],
  ['Model training', 'Training and view creation are offline steps. The running app only loads the finished models and never calls out for predictions.'],
  ['Dashboard data', 'The Dashboard and Products pages are prototypes with sample data; forecasting, chat and the Knowledge Base use live data.'],
];

export interface Feature {
  name: string;
  route: string;
  description: string;
  backedBy: string;
  live: boolean;
}

export const features: Feature[] = [
  { name: 'Home', route: '/', description: 'Landing page that introduces the platform and links into each area.', backedBy: 'Static content', live: false },
  { name: 'Dashboard', route: '/dashboard', description: 'Portfolio KPIs, product sales trend, retailer distribution, trending news and best-performing products.', backedBy: 'Sample data (UI prototype)', live: false },
  { name: 'Products', route: '/products', description: 'Browse the product catalogue with attributes and customer reviews.', backedBy: 'Sample data (UI prototype)', live: false },
  { name: 'NPD Section', route: '/npd', description: 'Create new product concepts, run demand forecasts, and review saved NPD products with charts, retailer split and similar products.', backedBy: 'Local ML models + SQLite', live: true },
  { name: 'Chat', route: '/chat', description: 'Three modes: NPD Research (web research and forecasts), Database (plain-English SQL) and Documents (RAG). Requires Agent Mode in the sidebar.', backedBy: 'Azure OpenAI, Tavily, ChromaDB, SQLite', live: true },
  { name: 'Knowledge Base', route: '/knowledge-base', description: 'Upload files or URLs into collections, browse indexed documents and delete them.', backedBy: 'ChromaDB + SQLite', live: true },
  { name: 'Chat History', route: '/chat-history', description: 'Overview of previous conversations.', backedBy: 'Sample data (UI prototype)', live: false },
];

export const storage = [
  { name: 'npd_input', kind: 'SQLite table', detail: 'One row per product concept; id is {product_id}_{timestamp}; created by User or Agent.' },
  { name: 'npd_prediction_output', kind: 'SQLite table', detail: 'One row per forecast month with retailer split and total.' },
  { name: 'npd_similarity_details', kind: 'SQLite table', detail: 'Similar historical products used for each forecast.' },
  { name: 'documents', kind: 'SQLite table', detail: 'Knowledge Base file metadata (name, type, size, collection, chunks).' },
  { name: 'demand_forecasting_final + product tables', kind: 'SQLite tables', detail: 'Historical data used for similarity matching and queried by the SQL agent.' },
  { name: 'chroma_rag_db', kind: 'ChromaDB', detail: 'Embedded document chunks in collections: documents, urls, code, research, support.' },
  { name: 'uploads/', kind: 'Files', detail: 'Original uploads and generated research reports (.md).' },
  { name: 'ml/artifacts', kind: 'Model files', detail: 'Random Forest model, label encoders, feature list and metadata for each of the four categories.' },
];

export const apiGroups: { group: string; items: [string, string, string][] }[] = [
  { group: 'Forecasting', items: [['POST', '/api/predict', 'Forecast a list of products and save results'], ['POST', '/api/predict/single', 'Forecast one product (testing)']] },
  { group: 'NPD data', items: [['GET', '/api/npd/products/all', 'List saved NPD products'], ['GET', '/api/npd/{npd_id}', 'Full record with predictions'], ['POST', '/api/npd/products/delete', 'Delete products and related data']] },
  { group: 'Research', items: [['POST', '/api/research/stream', 'Run the research agent (SSE)'], ['POST', '/api/research', 'Run it and return one response'], ['GET', '/api/research/health', 'Agent readiness check']] },
  { group: 'Chat (LLM)', items: [['POST', '/api/llm/answer/stream', 'Streaming answer, with optional RAG'], ['POST', '/api/llm/database/answer/stream', 'Streaming SQL-agent answer'], ['POST', '/api/llm/answer', 'Non-streaming answer']] },
  { group: 'Knowledge Base', items: [['POST', '/api/rag/upload', 'Upload and index a file'], ['POST', '/api/rag/upload/url', 'Index a web page'], ['POST', '/api/rag/query', 'Semantic search'], ['GET', '/api/documents', 'List documents'], ['DELETE', '/api/documents/{id}', 'Delete a document']] },
  { group: 'Other', items: [['GET', '/api/analysis/chart-data', 'Chart data for analysis views'], ['GET', '/report/{file}', 'Research report viewer']] },
];

export const configVars: [string, string][] = [
  ['AZURE_OPENAI_ENDPOINT / _API_KEY', 'Azure OpenAI access (required)'],
  ['AZURE_OPENAI_DEPLOYMENT / _MODEL', 'Chat model deployment'],
  ['AZURE_OPENAI_EMBEDDING_DEPLOYMENT', 'Embedding model for the Knowledge Base'],
  ['TAVILY_API_KEY', 'Web search for the research agent'],
  ['RAG_PERSIST_DIRECTORY / RAG_UPLOADS_DIRECTORY', 'Where vectors and uploads are stored'],
  ['RAG_CHUNK_SIZE / RAG_OVERLAP_SIZE', 'Chunking in tokens (400 / 50)'],
];
