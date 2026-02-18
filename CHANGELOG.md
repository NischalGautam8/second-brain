# Changelog

All notable changes to Second Brain will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial monorepo setup with Turborepo + pnpm workspaces
- `@second-brain/shared` package with TypeScript types, utilities, and constants
- `@second-brain/daemon` package with Fastify server
  - `/ingest` endpoint for page content ingestion
  - `/query` endpoint for semantic search + AI synthesis
  - `/health` endpoint for status checks
  - `/history` endpoint for paginated browsing history
  - `/config` endpoint for runtime configuration
  - `/stats` endpoint for storage statistics
- LanceDB vector store for semantic search
- SQLite metadata store for browsing history
- AI provider support: OpenAI, Anthropic Claude, Ollama (local), GitHub Copilot
- Provider factory with hot-swapping
- `@second-brain/extension` Chrome Manifest V3 extension
  - Content script using Readability.js for page extraction
  - Background service worker with retry queue
  - Side panel with chat UI, history view, and settings
  - Popup with connection status
- GitHub Actions CI/CD workflows
- MIT License

[Unreleased]: https://github.com/your-org/second-brain/compare/HEAD
