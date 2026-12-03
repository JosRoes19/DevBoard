import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { buildApp } from './app.js';
import { NotFoundError } from './domain/errors.js';

describe('API App Foundation', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp({ logger: false });
    app.get('/test-error', async () => {
      throw new NotFoundError('Task not found');
    });
    app.post('/test-zod', async (request) => {
      const schema = z.object({ title: z.string().min(3) });
      return schema.parse(request.body);
    });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('responds 200 on GET /health', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    const body = res.json<{ status: string; service: string }>();
    expect(body.status).toBe('ok');
    expect(body.service).toBe('@devboard/api');
  });

  it('maps AppError to its HTTP status and error code', async () => {
    const res = await app.inject({ method: 'GET', url: '/test-error' });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({
      error: 'NOT_FOUND',
      message: 'Task not found',
    });
  });

  it('maps ZodError to 400 VALIDATION_ERROR', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/test-zod',
      payload: { title: 'ab' },
    });
    expect(res.statusCode).toBe(400);
    const body = res.json<{ error: string }>();
    expect(body.error).toBe('VALIDATION_ERROR');
  });
});
