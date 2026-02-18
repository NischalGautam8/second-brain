# 🧠 Second Brain — Implementation Plan

> **A local-first, privacy-respecting personal knowledge base that captures your browsing history, embeds it in a vector database, and lets you search your own memory with AI.**

---

## 1. Project Overview

### Vision
Second Brain is an open-source productivity tool that acts as your external memory. A browser extension silently captures the content of pages you visit, sends it to a local daemon, which embeds and stores it in a local vector database. A side panel in the browser lets you ask natural-language questions like *"What was that article I read last week about TypeScript features?"* and get synthesized answers from your own browsing history.

### Core Principles
- **Local-first & Privacy-respecting** — All data stays on your machine by default
- **Multi-provider AI** — Support for OpenAI, Claude, Ollama, and GitHub Copilot
- **Open Source** — MIT licensed, community-driven
- **Best Practices** — TypeScript strict mode, monorepo, CI/CD, testing, linting

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Browser Extension                     │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Content  │  │  Background  │  │    Side Panel      │  │
│  │ Script   │→ │  Service     │  │  (Chat UI)         │  │
│  │ (extract)│  │  Worker      │  │  Ask questions     │  │
│  └──────────┘  └──────┬───────┘  └────────┬──────────┘  │
└─────────────────────────┼──────────────────┼────────────┘
                          │ HTTP             │ HTTP
                          ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                   Local Daemon (Node.js)                 │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Ingest   │  │  Query       │  │  AI Provider      │  │
│  │ Service  │  │  Service     │  │  Manager           │  │
│  │          │  │              │  │  (OpenAI/Claude/   │  │
│  │ • chunk  │  │ • embed query│  │   Ollama/Copilot)  │  │
│  │ • embed  │  │ • vector     │  │                    │  │
│  │ • store  │  │   search     │  │                    │  │
│  └────┬─────┘  │ • synthesize │  └───────────────────┘  │
│       │        └──────┬───────┘                          │
│       ▼               ▼                                  │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              LanceDB (Vector Store)                 │ │
│  │  • Embedded vectors  • Full metadata  • FTS index   │ │
│  └─────────────────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              SQLite (Metadata & Config)              │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Why LanceDB over ChromaDB?
- **Zero-dependency** — Embedded, no separate server process needed
- **Native TypeScript** — First-class TS support via `@lancedb/lancedb`
- **Performant** — Columnar (Arrow-based), fast ANN search
- **Lightweight** — Perfect for local-first apps

---

## 3. Tech Stack

| Layer              | Technology                              |
|--------------------|-----------------------------------------|
| Language           | TypeScript (strict mode)                |
| Monorepo           | Turborepo + pnpm workspaces             |
| Daemon/Server      | Node.js + Fastify                       |
| Vector DB          | LanceDB (embedded)                      |
| Metadata DB        | SQLite via better-sqlite3                |
| Embeddings         | OpenAI / Ollama / local (all-MiniLM-L6) |
| LLM Providers      | OpenAI, Anthropic Claude, Ollama, GitHub Copilot |
| Browser Extension  | Chrome Manifest V3 (TypeScript + Vite)  |
| Extension UI       | React + Tailwind CSS (side panel)       |
| Testing            | Vitest + Playwright (E2E)               |
| Linting            | ESLint (flat config) + Prettier         |
| CI/CD              | GitHub Actions                          |
| Docs               | TypeDoc + README                        |

---

## 4. Monorepo Structure

```
second-brain/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                 # Lint, test, build
│   │   └── release.yml            # Version & publish
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── packages/
│   ├── shared/                    # @second-brain/shared
│   │   ├── src/
│   │   │   ├── types/             # Shared TypeScript types
│   │   │   │   ├── index.ts
│   │   │   │   ├── document.ts    # Document, Chunk, Embedding types
│   │   │   │   ├── query.ts       # Query, SearchResult types
│   │   │   │   ├── provider.ts    # AI provider interfaces
│   │   │   │   └── config.ts      # Configuration types
│   │   │   ├── constants/         # Shared constants
│   │   │   ├── utils/             # Shared utilities
│   │   │   │   ├── text.ts        # Text chunking, cleaning
│   │   │   │   ├── url.ts         # URL parsing, normalization
│   │   │   │   └── hash.ts        # Content hashing (dedup)
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── daemon/                    # @second-brain/daemon
│   │   ├── src/
│   │   │   ├── server/
│   │   │   │   ├── index.ts       # Fastify server bootstrap
│   │   │   │   ├── routes/
│   │   │   │   │   ├── ingest.ts  # POST /ingest
│   │   │   │   │   ├── query.ts   # POST /query
│   │   │   │   │   ├── health.ts  # GET /health
│   │   │   │   │   ├── history.ts # GET /history
│   │   │   │   │   └── config.ts  # GET/PUT /config
│   │   │   │   └── middleware/
│   │   │   │       ├── auth.ts    # Local auth token validation
│   │   │   │       └── rateLimit.ts
│   │   │   ├── services/
│   │   │   │   ├── ingest.service.ts      # Content processing pipeline
│   │   │   │   ├── query.service.ts       # Search & synthesis
│   │   │   │   ├── embedding.service.ts   # Embedding orchestration
│   │   │   │   └── config.service.ts      # Runtime config management
│   │   │   ├── providers/
│   │   │   │   ├── base.provider.ts       # Abstract base class
│   │   │   │   ├── openai.provider.ts     # OpenAI (GPT + embeddings)
│   │   │   │   ├── anthropic.provider.ts  # Claude
│   │   │   │   ├── ollama.provider.ts     # Ollama (local)
│   │   │   │   ├── copilot.provider.ts    # GitHub Copilot
│   │   │   │   └── provider.factory.ts    # Factory + registry
│   │   │   ├── storage/
│   │   │   │   ├── vector.store.ts        # LanceDB wrapper
│   │   │   │   └── metadata.store.ts      # SQLite wrapper
│   │   │   ├── config/
│   │   │   │   ├── default.config.ts
│   │   │   │   └── schema.ts              # Zod config validation
│   │   │   └── index.ts                   # Entry point
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── extension/                 # @second-brain/extension
│       ├── src/
│       │   ├── background/
│       │   │   └── service-worker.ts      # Background service worker
│       │   ├── content/
│       │   │   └── extractor.ts           # DOM text extraction
│       │   ├── sidepanel/
│       │   │   ├── App.tsx                # React side panel app
│       │   │   ├── components/
│       │   │   │   ├── ChatMessage.tsx
│       │   │   │   ├── SearchBar.tsx
│       │   │   │   ├── SourceCard.tsx
│       │   │   │   ├── SettingsPanel.tsx
│       │   │   │   └── HistoryList.tsx
│       │   │   ├── hooks/
│       │   │   │   ├── useQuery.ts
│       │   │   │   ├── useDaemon.ts
│       │   │   │   └── useSettings.ts
│       │   │   └── styles/
│       │   │       └── index.css
│       │   ├── popup/
│       │   │   └── Popup.tsx              # Quick status popup
│       │   └── utils/
│       │       └── api.ts                 # Daemon HTTP client
│       ├── public/
│       │   ├── manifest.json              # MV3 manifest
│       │   └── icons/
│       ├── vite.config.ts
│       ├── package.json
│       └── tsconfig.json
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.base.json
├── .eslintrc.cjs
├── .prettierrc
├── LICENSE                        # MIT
├── README.md
├── CONTRIBUTING.md
└── CHANGELOG.md
```

---

## 5. Detailed Component Design

### 5.1 Shared Package (`@second-brain/shared`)

**Key Types:**
```typescript
// document.ts
interface BrowsingDocument {
  id: string;                    // UUID
  url: string;                   // Normalized URL
  title: string;
  content: string;               // Cleaned text content
  contentHash: string;           // SHA-256 for dedup
  favicon?: string;
  timestamp: Date;
  domain: string;
  chunks: DocumentChunk[];
}

interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  embedding?: number[];
  chunkIndex: number;
  metadata: ChunkMetadata;
}

// provider.ts
interface LLMProvider {
  name: string;
  generateCompletion(prompt: string, context: string[]): Promise<string>;
  generateEmbedding(text: string): Promise<number[]>;
  generateEmbeddings(texts: string[]): Promise<number[][]>;
  isAvailable(): Promise<boolean>;
}

// config.ts
interface SecondBrainConfig {
  daemon: { port: number; host: string; authToken: string };
  provider: { active: ProviderName; openai?: OpenAIConfig; anthropic?: AnthropicConfig; ollama?: OllamaConfig; copilot?: CopilotConfig };
  ingestion: { chunkSize: number; chunkOverlap: number; excludePatterns: string[]; minContentLength: number };
  storage: { dataDir: string; maxStorageMB: number };
}
```

### 5.2 Daemon (`@second-brain/daemon`)

#### Ingest Pipeline
```
Page Content → Clean HTML → Extract Text → Deduplicate (hash)
  → Chunk (recursive text splitter) → Embed (batch)
  → Store in LanceDB + SQLite metadata
```

#### API Routes

| Method | Route         | Description                        |
|--------|---------------|------------------------------------|
| POST   | `/ingest`     | Receive + process page content     |
| POST   | `/query`      | Semantic search + LLM synthesis    |
| GET    | `/health`     | Daemon status check                |
| GET    | `/history`    | Paginated browsing history         |
| DELETE | `/history/:id`| Delete a specific entry            |
| GET    | `/config`     | Get current configuration          |
| PUT    | `/config`     | Update configuration               |
| GET    | `/stats`      | Storage stats, document count      |

#### Query Pipeline
```
User Question → Embed Question → Vector Search (top-k=10)
  → Re-rank results → Build context window
  → LLM Synthesis (with sources) → Return answer + citations
```

### 5.3 AI Provider System

**Abstract Base:**
```typescript
abstract class BaseProvider implements LLMProvider {
  abstract name: string;
  abstract generateCompletion(prompt: string, context: string[]): Promise<string>;
  abstract generateEmbedding(text: string): Promise<number[]>;
  abstract isAvailable(): Promise<boolean>;

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    // Default: sequential. Providers can override with batch APIs.
    return Promise.all(texts.map(t => this.generateEmbedding(t)));
  }
}
```

**Provider Details:**

| Provider        | Embeddings                  | Completion         | Notes                           |
|-----------------|-----------------------------|--------------------|---------------------------------|
| OpenAI          | `text-embedding-3-small`    | `gpt-4o-mini`      | Best quality, requires API key  |
| Anthropic       | (use OpenAI/Ollama embed)   | `claude-3-5-sonnet` | Completion only, pair w/ embed |
| Ollama          | `nomic-embed-text`          | `llama3.2`          | Fully local, no API key        |
| GitHub Copilot  | (use OpenAI/Ollama embed)   | Copilot Chat API   | Requires GH auth               |

### 5.4 Browser Extension (`@second-brain/extension`)

**Manifest V3 Permissions:**
```json
{
  "permissions": ["activeTab", "sidePanel", "storage", "tabs"],
  "host_permissions": ["http://localhost:*/*"],
  "content_scripts": [{ "matches": ["<all_urls>"], "js": ["content/extractor.js"] }],
  "side_panel": { "default_path": "sidepanel/index.html" },
  "background": { "service_worker": "background/service-worker.js" }
}
```

**Content Script Logic:**
1. Wait for page load (+ debounce for SPAs via MutationObserver)
2. Extract main content using `Readability.js` (Mozilla's algorithm)
3. Send `{ url, title, content, timestamp }` to background service worker
4. Service worker forwards to daemon `POST /ingest`
5. Respect exclude patterns (e.g., skip banking sites, social media feeds)

**Side Panel Features:**
- Chat-style Q&A interface
- Source cards with links back to original pages
- Browsing history timeline view
- Settings panel (provider selection, API keys, exclude patterns)
- Real-time daemon connection status indicator

---

## 6. Storage Design

### LanceDB Table Schema
```typescript
const documentsTable = {
  id: 'string',           // chunk ID
  documentId: 'string',   // parent document ID
  content: 'string',      // chunk text
  vector: 'vector(384)',  // embedding (384-dim for MiniLM, 1536 for OpenAI)
  url: 'string',
  title: 'string',
  domain: 'string',
  timestamp: 'timestamp',
  chunkIndex: 'int32',
};
```

### SQLite Metadata Tables
```sql
CREATE TABLE documents (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  title TEXT,
  domain TEXT,
  content_hash TEXT UNIQUE,   -- deduplication
  content_length INTEGER,
  chunk_count INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_domain ON documents(domain);
CREATE INDEX idx_documents_created ON documents(created_at);
CREATE INDEX idx_documents_hash ON documents(content_hash);
```

---

## 7. Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Initialize monorepo (Turborepo + pnpm)
- [ ] Set up TypeScript configs, ESLint, Prettier
- [ ] Build `@second-brain/shared` types and utilities
- [ ] Implement text chunking (recursive character splitter)
- [ ] Set up LanceDB + SQLite storage layer
- [ ] Implement Ollama provider (local-first, no API key needed)
- [ ] Build basic Fastify daemon with `/ingest` and `/health`
- [ ] Write unit tests for core utilities

### Phase 2: Core Intelligence (Week 3-4)
- [ ] Implement OpenAI provider (embeddings + completion)
- [ ] Implement Anthropic provider (completion only)
- [ ] Implement GitHub Copilot provider
- [ ] Build provider factory and hot-swapping
- [ ] Implement `/query` route with vector search + synthesis
- [ ] Add content deduplication (hash-based)
- [ ] Implement `/history` and `/stats` routes
- [ ] Add `/config` route for runtime configuration

### Phase 3: Browser Extension (Week 5-6)
- [ ] Scaffold Chrome extension with Vite + React + MV3
- [ ] Build content script with Readability.js extraction
- [ ] Implement background service worker (queue + retry)
- [ ] Build side panel chat UI (React)
- [ ] Build settings panel (provider config, exclude patterns)
- [ ] Build history timeline view
- [ ] Add daemon connection status indicator
- [ ] Handle SPA navigation (MutationObserver)

### Phase 4: Polish & Open Source (Week 7-8)
- [ ] Add E2E tests (Playwright)
- [ ] Set up GitHub Actions CI/CD
- [ ] Write comprehensive README with GIFs/screenshots
- [ ] Write CONTRIBUTING.md guide
- [ ] Add rate limiting and error handling
- [ ] Performance optimization (batch embeddings, lazy loading)
- [ ] Add storage management (auto-cleanup, size limits)
- [ ] Create GitHub releases workflow
- [ ] Add TypeDoc API documentation

### Phase 5: Advanced Features (Future)
- [ ] Firefox extension support
- [ ] Full-text search (hybrid: vector + FTS)
- [ ] Automatic topic clustering / tagging
- [ ] Daily/weekly digest summaries
- [ ] Import from bookmarks, Pocket, Instapaper
- [ ] Export functionality (JSON, Markdown)
- [ ] Multi-device sync (optional, encrypted)

---

## 8. Key Design Decisions

### 8.1 Why Fastify over Express?
- 2-3x faster request handling
- Built-in schema validation (Zod integration)
- First-class TypeScript support
- Plugin architecture aligns with our modular design

### 8.2 Why LanceDB over ChromaDB?
- Truly embedded (no separate process)
- Apache Arrow columnar format = fast
- Native Node.js bindings
- Better for desktop/local-first apps

### 8.3 Why Readability.js for content extraction?
- Battle-tested (Mozilla's reader mode algorithm)
- Strips nav, ads, sidebars automatically
- Returns clean article text
- Handles diverse website structures

### 8.4 Provider Architecture
Uses **Strategy Pattern** with a **Factory**:
- Easy to add new providers (implement `LLMProvider` interface)
- Hot-swappable at runtime via config
- Embedding provider can differ from completion provider
- Graceful fallback if a provider is unavailable

---

## 9. Security & Privacy

- **Local-only by default** — No data leaves your machine unless using cloud AI APIs
- **Auth token** — Daemon requires a local auth token (auto-generated on first run)
- **Exclude patterns** — Skip sensitive sites (banking, email, etc.)
- **No telemetry** — Zero tracking, zero analytics
- **API keys encrypted** — Stored encrypted in SQLite config
- **Content hashing** — SHA-256 for deduplication, not content storage

---

## 10. Configuration Example

```yaml
# ~/.second-brain/config.yaml
daemon:
  port: 21100
  host: "127.0.0.1"

provider:
  active: "ollama"          # Default: fully local
  embedding: "ollama"       # Can differ from completion provider
  openai:
    apiKey: "sk-..."
    model: "gpt-4o-mini"
    embeddingModel: "text-embedding-3-small"
  anthropic:
    apiKey: "sk-ant-..."
    model: "claude-3-5-sonnet-20241022"
  ollama:
    baseUrl: "http://localhost:11434"
    model: "llama3.2"
    embeddingModel: "nomic-embed-text"
  copilot:
    authToken: "ghu_..."

ingestion:
  chunkSize: 1000
  chunkOverlap: 200
  minContentLength: 100
  excludePatterns:
    - "*://mail.google.com/*"
    - "*://*.bank.*/*"
    - "*://localhost/*"

storage:
  dataDir: "~/.second-brain/data"
  maxStorageMB: 5000
```

---

## 11. NPM Scripts & Commands

```bash
# Development
pnpm dev                    # Start daemon in dev mode
pnpm dev:extension          # Build extension with watch
pnpm dev:all                # Start everything

# Building
pnpm build                  # Build all packages
pnpm build:daemon           # Build daemon only
pnpm build:extension        # Build extension (produces dist/)

# Testing
pnpm test                   # Run all tests
pnpm test:unit              # Unit tests only
pnpm test:e2e               # E2E tests only

# Linting
pnpm lint                   # ESLint + Prettier check
pnpm lint:fix               # Auto-fix

# Running
pnpm start                  # Start daemon (production)
second-brain start          # CLI command (after global install)
second-brain status          # Check daemon status
second-brain config          # Open config
```

---

## 12. Open Source Checklist

- [ ] MIT License
- [ ] Comprehensive README with installation guide
- [ ] CONTRIBUTING.md with dev setup instructions
- [ ] CODE_OF_CONDUCT.md
- [ ] Issue templates (bug report, feature request)
- [ ] PR template
- [ ] GitHub Actions CI (lint, test, build)
- [ ] Semantic versioning with changesets
- [ ] TypeDoc generated API docs
- [ ] Demo GIF in README

---

## Next Steps

**Ready to start building?** The recommended order is:
1. Initialize the monorepo scaffold
2. Build the shared types package
3. Implement the storage layer (LanceDB + SQLite)
4. Build the daemon with the first provider (Ollama)
5. Build the browser extension
6. Add remaining providers
7. Polish and publish

> Say **"Let's start building"** and I'll scaffold the entire monorepo and begin implementation.
