#!/usr/bin/env node
// Daemon entry point

import { join } from 'path';
import { ConfigService } from './services/config.service.js';
import { MetadataStore } from './storage/metadata.store.js';
import { VectorStore } from './storage/vector.store.js';
import { EmbeddingService } from './services/embedding.service.js';
import { IngestService } from './services/ingest.service.js';
import { QueryService } from './services/query.service.js';
import { createServer } from './server/index.js';

export async function main(): Promise<void> {
  // Load configuration
  const configService = new ConfigService();
  const config = configService.getConfig();

  console.info(`[Second Brain] Starting daemon on ${config.daemon.host}:${config.daemon.port}`);
  console.info(`[Second Brain] Data directory: ${config.storage.dataDir}`);
  console.info(`[Second Brain] Active provider: ${config.provider.active}`);
  console.info(`[Second Brain] Embedding provider: ${config.provider.embedding}`);

  // Initialize storage
  const metadataStore = new MetadataStore(join(config.storage.dataDir, 'metadata.db'));
  const vectorStore = new VectorStore(config.storage.dataDir);

  // Initialize embedding service to get dimension
  const embeddingService = new EmbeddingService(config);
  const embeddingDimension = embeddingService.getDimension();

  // Initialize vector store with correct dimension
  await vectorStore.initialize(embeddingDimension);

  // Initialize services
  const ingestService = new IngestService(vectorStore, metadataStore, embeddingService, config);
  const queryService = new QueryService(vectorStore, embeddingService, config);

  // Create and start server
  const server = await createServer({
    config,
    ingestService,
    queryService,
    configService,
    metadataStore,
    vectorStore,
  });

  // Start listening
  await server.listen({ port: config.daemon.port, host: config.daemon.host });

  console.info(`[Second Brain] Daemon running at http://${config.daemon.host}:${config.daemon.port}`);
  console.info(`[Second Brain] Auth token stored in: ~/.second-brain/config.yaml`);

  // Graceful shutdown
  const shutdown = async (): Promise<void> => {
    console.info('[Second Brain] Shutting down...');
    await server.close();
    metadataStore.close();
    process.exit(0);
  };

  process.on('SIGTERM', () => { void shutdown(); });
  process.on('SIGINT', () => { void shutdown(); });
}

// Only auto-run when executed directly (not when imported by CLI)
const isDirectExecution = process.argv[1]?.endsWith('daemon/dist/index.js')
  || process.argv[1]?.endsWith('daemon\\dist\\index.js');
if (isDirectExecution) {
  main().catch((err) => {
    console.error('[Second Brain] Fatal error:', err);
    process.exit(1);
  });
}
