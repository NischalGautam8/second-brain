// Config routes - GET/PUT /config, GET /stats

import type { FastifyInstance } from 'fastify';
import type { ConfigService } from '../../services/config.service.js';
import type { MetadataStore } from '../../storage/metadata.store.js';
import type { VectorStore } from '../../storage/vector.store.js';
import type { PartialConfig } from '../../../shared/index.js';

export async function configRoutes(
  fastify: FastifyInstance,
  options: {
    configService: ConfigService;
    metadataStore: MetadataStore;
    vectorStore: VectorStore;
  },
): Promise<void> {
  fastify.get('/config', async (_request, reply) => {
    const config = options.configService.getConfig();
    // Redact sensitive keys from response
    const safeConfig = {
      ...config,
      provider: {
        ...config.provider,
        openai: config.provider.openai
          ? { ...config.provider.openai, apiKey: '***' }
          : undefined,
        anthropic: config.provider.anthropic
          ? { ...config.provider.anthropic, apiKey: '***' }
          : undefined,
        copilot: config.provider.copilot
          ? { ...config.provider.copilot, authToken: '***' }
          : undefined,
      },
      daemon: {
        ...config.daemon,
        authToken: '***',
      },
    };
    return reply.send(safeConfig);
  });

  fastify.put('/config', async (request, reply) => {
    try {
      const updates = request.body as PartialConfig;
      const newConfig = options.configService.updateConfig(updates);
      return reply.send({ success: true, config: { provider: { active: newConfig.provider.active } } });
    } catch (err) {
      fastify.log.error(err, 'Config update failed');
      return reply.code(400).send({
        error: 'Bad Request',
        message: err instanceof Error ? err.message : 'Invalid configuration',
      });
    }
  });

  fastify.get('/stats', async (_request, reply) => {
    const dbStats = options.metadataStore.getStats();
    const chunkCount = await options.vectorStore.getChunkCount();

    return reply.send({
      documentCount: dbStats.documentCount,
      chunkCount,
      storageSizeMB: 0, // TODO: calculate actual size
      topDomains: dbStats.topDomains,
      oldestEntry: dbStats.oldestEntry,
      newestEntry: dbStats.newestEntry,
    });
  });
}
