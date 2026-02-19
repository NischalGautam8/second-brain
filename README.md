# 🧠 Second Brain

> A local-first, privacy-respecting personal knowledge base that captures your browsing history, embeds it in a vector database, and lets you search your own memory with AI.

[![CI](https://github.com/your-org/second-brain/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/second-brain/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue.svg)](https://www.typescriptlang.org/)

## What is Second Brain?

Second Brain is an open-source productivity tool that acts as your external memory. A browser extension silently captures the content of pages you visit, sends it to a local daemon, which embeds and stores it in a local vector database. A side panel in the browser lets you ask natural-language questions like *"What was that article I read last week about TypeScript features?"* and get synthesized answers from your own browsing history.

### Core Principles

- **Local-first & Privacy-respecting** — All data stays on your machine by default
- **Multi-provider AI** — Support for OpenAI, Claude, Ollama (fully local), and GitHub Copilot
- **Open Source** — MIT licensed, community-driven
- **Best Practices** — TypeScript strict mode, monorepo, CI/CD, testing, linting

---

## Architecture

```
Browser Extension                    Local Daemon (Node.js + Fastify)
┌────────────────────┐              ┌──────────────────────────────────┐
│ Content Script     │──POST ingest─→│ Ingest Service                   │
│ (Readability.js)   │              │  chunk → embed → store           │
│                    │              │                                   │
│ Side Panel (React) │──POST query──→│ Query Service                    │
│ Chat UI            │←─── answer ──│  embed → vector search → LLM     │
│ History view       │              │                                   │
│ Settings panel     │              │ Storage: LanceDB + SQLite         │
└────────────────────┘              └──────────────────────────────────┘
```

---

## Prerequisites

- **Node.js**: >= 20.0.0
- **pnpm**: >= 9.0.0 (required for Option 2)
- **AI Provider**: One of Ollama (recommended for local use), OpenAI, or Anthropic.

## Installation & Setup


### Option 1: Global NPM Install (Recommended)

This is the easiest way to get the CLI tool.

```bash
# 1. Install the CLI globally
npm install -g @nishchal-gautam/second-brain

# 2. Run initial setup (configure AI providers, etc.)
second-brain init

# 3. Start the daemon
second-brain start
```

### Option 2: Clone & Build (For Development)

Use this if you want to contribute or run the latest source code.

```bash
# 1. Clone the repository
git clone https://github.com/NischalGautam8/second-brain.git
cd second-brain

# 2. Install dependencies & build
pnpm install
pnpm build

# 3. Start the daemon
pnpm start
```

The daemon will start on `http://127.0.0.1:21100`.


Your auth token is auto-generated and saved to `~/.second-brain/config.yaml`.

### 3. Install the Browser Extension

1. Build the extension: `pnpm build:extension`
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked** and select `packages/extension/dist/`
5. Click the Second Brain icon and set your auth token (from `~/.second-brain/config.yaml`)

### 4. Configure AI Provider

**Ollama (fully local, no API key):**
```bash
# Install Ollama from https://ollama.com
ollama pull llama3.2
ollama pull nomic-embed-text
```

The daemon defaults to Ollama. No additional configuration needed.

**OpenAI:**
Edit `~/.second-brain/config.yaml`:
```yaml
provider:
  active: openai
  embedding: openai
  openai:
    apiKey: "sk-..."
    model: "gpt-4o-mini"
    embeddingModel: "text-embedding-3-small"
```

**Anthropic Claude (uses Ollama for embeddings):**
```yaml
provider:
  active: anthropic
  embedding: ollama
  anthropic:
    apiKey: "sk-ant-..."
    model: "claude-3-5-sonnet-20241022"
```

---

## Configuration

Config file location: `~/.second-brain/config.yaml`

```yaml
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

## API Reference

The daemon exposes a REST API on `http://127.0.0.1:21100`:

| Method | Endpoint        | Description                    |
|--------|-----------------|--------------------------------|
| GET    | `/health`       | Check daemon status            |
| POST   | `/ingest`       | Ingest page content            |
| POST   | `/query`        | Semantic search + AI synthesis |
| GET    | `/history`      | Paginated browsing history     |
| DELETE | `/history/:id`  | Delete a specific document     |
| GET    | `/config`       | Get current configuration      |
| PUT    | `/config`       | Update configuration           |
| GET    | `/stats`        | Storage statistics             |

All endpoints except `/health` require the `X-Second-Brain-Token` header.

---

## Development

```bash
# Install dependencies
pnpm install

# Start daemon in dev mode (hot reload)
pnpm dev

# Build all packages
pnpm build

# Run tests
pnpm test

# Lint
pnpm lint
pnpm lint:fix
```

### Monorepo Structure

```
second-brain/
├── packages/
│   ├── shared/      # @second-brain/shared - Types, utilities
│   ├── daemon/      # @second-brain/daemon - Local server
│   └── extension/   # @second-brain/extension - Chrome extension
├── .github/
│   └── workflows/   # CI/CD
├── turbo.json
└── pnpm-workspace.yaml
```

---

## Security & Privacy

- **Local-only by default** — No data leaves your machine unless using cloud AI APIs
- **Auth token** — Daemon requires a local auth token (auto-generated on first run, stored in config)
- **Exclude patterns** — Skip sensitive sites (banking, email, etc.) via config
- **No telemetry** — Zero tracking, zero analytics
- **Content hashing** — SHA-256 for deduplication

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup and contribution guidelines.

---

## Roadmap

- [ ] Firefox extension support
- [ ] Full-text search (hybrid: vector + FTS)
- [ ] Automatic topic clustering / tagging
- [ ] Daily/weekly digest summaries
- [ ] Import from bookmarks, Pocket, Instapaper
- [ ] Export functionality (JSON, Markdown)
- [ ] Multi-device sync (optional, encrypted)

---

## License

MIT © Second Brain Contributors
