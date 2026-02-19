// Query route - POST /query

import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { QueryService } from '../../services/query.service.js';

const QueryBodySchema = z.object({
  query: z.string().min(1),
  topK: z.number().int().min(1).max(50).optional(),
  filters: z
    .object({
      domains: z.array(z.string()).optional(),
      dateFrom: z.string().datetime().optional(),
      dateTo: z.string().datetime().optional(),
    })
    .optional(),
});

export async function queryRoutes(
  fastify: FastifyInstance,
  options: { queryService: QueryService },
): Promise<void> {
  fastify.post('/query', async (request, reply) => {
    const parsed = QueryBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Bad Request',
        message: parsed.error.issues.map((i) => i.message).join(', '),
      });
    }

    const { query, topK, filters } = parsed.data;

    try {
      const result = await options.queryService.query({
        query,
        ...(topK !== undefined && { topK }),
        ...(filters && {
          filters: {
            ...(filters.domains !== undefined && { domains: filters.domains }),
            ...(filters.dateFrom !== undefined && { dateFrom: new Date(filters.dateFrom) }),
            ...(filters.dateTo !== undefined && { dateTo: new Date(filters.dateTo) }),
          },
        }),
      });

      return reply.send(result);
    } catch (err) {
      fastify.log.error(err, 'Query failed');
      return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Failed to process query',
      });
    }
  });
}
