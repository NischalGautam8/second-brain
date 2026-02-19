// Health check route

import type { FastifyInstance } from 'fastify';
import type { SecondBrainConfig } from '../../../shared/index.js';

export async function healthRoutes(
  fastify: FastifyInstance,
  options: { config: SecondBrainConfig },
): Promise<void> {
  fastify.get('/health', async (_request, reply) => {
    await reply.send({
      status: 'ok',
      version: '0.1.0',
      provider: options.config.provider.active,
      embeddingProvider: options.config.provider.embedding,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });
}
