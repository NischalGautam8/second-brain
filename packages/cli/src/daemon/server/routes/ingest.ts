// Ingest route - POST /ingest

import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { IngestService } from '../../services/ingest.service.js';

const IngestBodySchema = z.object({
  url: z.string().url(),
  title: z.string().min(1),
  content: z.string().min(1),
  timestamp: z.string().datetime().optional(),
});

export async function ingestRoutes(
  fastify: FastifyInstance,
  options: { ingestService: IngestService },
): Promise<void> {
  fastify.post('/ingest', async (request, reply) => {
    const parsed = IngestBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Bad Request',
        message: parsed.error.issues.map((i) => i.message).join(', '),
      });
    }

    const { url, title, content, timestamp } = parsed.data;

    try {
      const result = await options.ingestService.ingest({
        url,
        title,
        content,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
      });

      return reply.code(result.skipped ? 200 : 201).send({
        success: true,
        documentId: result.documentId,
        chunkCount: result.chunkCount,
        skipped: result.skipped,
        reason: result.reason,
      });
    } catch (err) {
      fastify.log.error(err, 'Ingest failed');
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to process content',
      });
    }
  });
}
