// History routes - GET /history, DELETE /history/:id

import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MetadataStore } from '../../storage/metadata.store.js';
import type { IngestService } from '../../services/ingest.service.js';

const HistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  domain: z.string().optional(),
});

export async function historyRoutes(
  fastify: FastifyInstance,
  options: { metadataStore: MetadataStore; ingestService: IngestService },
): Promise<void> {
  fastify.get('/history', async (request, reply) => {
    const parsed = HistoryQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Bad Request',
        message: parsed.error.issues.map((i) => i.message).join(', '),
      });
    }

    const { page, pageSize, domain } = parsed.data;
    const result = options.metadataStore.getHistory(page, pageSize, domain);

    return reply.send({
      items: result.items,
      total: result.total,
      page,
      pageSize,
    });
  });

  fastify.delete('/history/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      const deleted = await options.ingestService.deleteDocument(id);
      if (!deleted) {
        return reply.code(404).send({ error: 'Not Found', message: 'Document not found' });
      }
      return reply.send({ success: true });
    } catch (err) {
      fastify.log.error(err, 'Delete failed');
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to delete document',
      });
    }
  });
}
