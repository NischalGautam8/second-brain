// Fastify server bootstrap

import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import type { SecondBrainConfig } from '../../shared/index.js';
import { createAuthMiddleware } from './middleware/auth.js';
import { healthRoutes } from './routes/health.js';
import { ingestRoutes } from './routes/ingest.js';
import { queryRoutes } from './routes/query.js';
import { historyRoutes } from './routes/history.js';
import { configRoutes } from './routes/config.js';
import type { IngestService } from '../services/ingest.service.js';
import type { QueryService } from '../services/query.service.js';
import type { ConfigService } from '../services/config.service.js';
import type { MetadataStore } from '../storage/metadata.store.js';
import type { VectorStore } from '../storage/vector.store.js';

export interface ServerDeps {
  config: SecondBrainConfig;
  ingestService: IngestService;
  queryService: QueryService;
  configService: ConfigService;
  metadataStore: MetadataStore;
  vectorStore: VectorStore;
}

export async function createServer(deps: ServerDeps) {
  const fastify = Fastify({
    logger: {
      level: 'info',
      transport: {
        target: 'pino-pretty',
        options: { colorize: true },
      },
    },
  });

  // CORS - only allow localhost
  await fastify.register(cors, {
    origin: ['http://localhost:*', 'chrome-extension://*'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  });

  // Rate limiting
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // Auth hook for all routes except /health
  const authMiddleware = createAuthMiddleware(deps.config.daemon.authToken);
  fastify.addHook('preHandler', async (request, reply) => {
    if (request.url === '/health') return;
    await authMiddleware(request, reply);
  });

  // Register routes
  await fastify.register(healthRoutes, { config: deps.config });
  await fastify.register(ingestRoutes, { ingestService: deps.ingestService });
  await fastify.register(queryRoutes, { queryService: deps.queryService });
  await fastify.register(historyRoutes, {
    metadataStore: deps.metadataStore,
    ingestService: deps.ingestService,
  });
  await fastify.register(configRoutes, {
    configService: deps.configService,
    metadataStore: deps.metadataStore,
    vectorStore: deps.vectorStore,
  });

  return fastify;
}
