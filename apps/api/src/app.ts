import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import Fastify, { type FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from './domain/errors.js';
import { env } from './lib/env.js';
import { authRoutes } from './routes/auth.routes.js';
import { projectRoutes } from './routes/project.routes.js';
import { sprintRoutes } from './routes/sprint.routes.js';
import { taskRoutes } from './routes/task.routes.js';

export interface BuildAppOptions {
  logger?: boolean;
}

/** Builds and configures the Fastify application instance. */
export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger ?? env.NODE_ENV === 'development',
  });

  await app.register(cors, {
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  await app.register(jwt, {
    secret: env.JWT_SECRET,
    sign: {
      expiresIn: env.JWT_EXPIRES_IN,
    },
  });

  app.addHook('onSend', async (_request, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    reply.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  });

  const authRateMap = new Map<string, number[]>();
  const RATE_WINDOW_MS = 60_000;
  const RATE_MAX_ATTEMPTS = 15;

  app.addHook('onRequest', async (request, reply) => {
    if (env.NODE_ENV === 'test') return;
    if (
      request.method === 'POST' &&
      (request.url.startsWith('/api/auth/login') ||
        request.url.startsWith('/api/auth/register'))
    ) {
      const now = Date.now();
      const key = `${request.ip}:${request.url.split('?')[0]}`;
      const timestamps = (authRateMap.get(key) ?? []).filter(
        (ts) => now - ts < RATE_WINDOW_MS,
      );
      if (timestamps.length >= RATE_MAX_ATTEMPTS) {
        return reply.status(429).send({
          error: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many authentication attempts. Please try again in a minute.',
        });
      }
      timestamps.push(now);
      authRateMap.set(key, timestamps);
    }
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: 'VALIDATION_ERROR',
        message: 'Invalid request payload',
        issues: error.flatten().fieldErrors,
      });
    }

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: error.code,
        message: error.message,
      });
    }

    app.log.error(error);
    return reply.status(500).send({
      error: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    });
  });

  app.get('/health', async () => {
    return {
      status: 'ok',
      service: '@devboard/api',
      timestamp: new Date().toISOString(),
    };
  });

  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(projectRoutes, { prefix: '/api/projects' });
  await app.register(sprintRoutes, { prefix: '/api' });
  await app.register(taskRoutes, { prefix: '/api' });

  return app;
}
