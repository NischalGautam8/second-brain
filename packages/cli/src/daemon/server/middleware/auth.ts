// Auth middleware - validate local auth token

import type { FastifyRequest, FastifyReply } from 'fastify';
import { AUTH_HEADER } from '../../../shared/index.js';

export function createAuthMiddleware(authToken: string) {
  return async function authMiddleware(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const token = request.headers[AUTH_HEADER.toLowerCase()];
    if (!token || token !== authToken) {
      await reply.code(401).send({ error: 'Unauthorized', message: 'Invalid auth token' });
    }
  };
}
