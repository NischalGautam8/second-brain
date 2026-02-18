# Contributing to Second Brain

Thank you for your interest in contributing! This guide will help you get started.

## Development Setup

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- Git

### Initial Setup

```bash
git clone https://github.com/your-org/second-brain.git
cd second-brain

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests to verify setup
pnpm test
```

## Project Structure

```
second-brain/
├── packages/
│   ├── shared/      # Shared types, utilities, constants
│   ├── daemon/      # Local Node.js server (Fastify)
│   └── extension/   # Chrome browser extension (React + Vite)
├── .github/
│   ├── workflows/   # CI/CD (GitHub Actions)
│   └── ISSUE_TEMPLATE/
├── turbo.json       # Turborepo config
└── pnpm-workspace.yaml
```

## Development Workflow

### Start the Daemon in Dev Mode

```bash
cd packages/daemon
pnpm dev
# Daemon starts with hot-reload on http://127.0.0.1:21100
```

### Build the Extension in Watch Mode

```bash
cd packages/extension
pnpm dev
# Extension rebuilds on file changes
```

### Running Tests

```bash
# All tests
pnpm test

# Unit tests only
pnpm test:unit

# Tests for a specific package
cd packages/shared && pnpm test
```

### Linting

```bash
pnpm lint        # Check for issues
pnpm lint:fix    # Auto-fix issues
```

## Adding a New AI Provider

1. Create `packages/daemon/src/providers/your-provider.provider.ts`
2. Extend `BaseProvider` and implement all abstract methods
3. Add the provider name to `ProviderName` in `packages/shared/src/types/provider.ts`
4. Register it in `packages/daemon/src/providers/provider.factory.ts`
5. Add configuration type in `packages/shared/src/types/provider.ts`
6. Add validation schema in `packages/daemon/src/config/schema.ts`
7. Write tests in `packages/daemon/src/__tests__/`

## Code Style

- TypeScript strict mode is enforced
- ESLint + Prettier for code formatting
- Run `pnpm lint:fix` before committing
- All new code should have tests

## Commit Convention

We follow Conventional Commits:

```
feat: add new AI provider
fix: resolve duplicate ingestion bug
docs: update installation guide
test: add unit tests for url utils
refactor: simplify chunking algorithm
```

## Pull Request Process

1. Fork the repo and create a feature branch
2. Make your changes with tests
3. Run `pnpm lint && pnpm test && pnpm build` — all must pass
4. Create a PR with the provided template
5. Address review feedback

## Reporting Issues

Use the GitHub issue templates:
- **Bug Report** — For bugs and unexpected behavior
- **Feature Request** — For new feature proposals

## Code of Conduct

Be respectful, constructive, and welcoming to all contributors.
