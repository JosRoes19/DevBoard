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
    trustProxy: env.NODE_ENV === 'production',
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
    reply.header('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    if (env.NODE_ENV === 'production') {
      reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
  });

  const authRateMap = new Map<string, number[]>();
  const RATE_WINDOW_MS = 60_000;
  const RATE_MAX_ATTEMPTS = 15;
  const RATE_LIMITED_AUTH_PATHS = new Set([
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/change-password',
  ]);

  app.addHook('onRequest', async (request, reply) => {
    if (env.NODE_ENV === 'test') return;
    const pathOnly = request.url.split('?')[0] ?? '';
    if (request.method === 'POST' && RATE_LIMITED_AUTH_PATHS.has(pathOnly)) {
      const now = Date.now();
      if (authRateMap.size > 1000) {
        for (const [entryKey, entryTs] of authRateMap.entries()) {
          if (entryTs.every((ts) => now - ts >= RATE_WINDOW_MS)) {
            authRateMap.delete(entryKey);
          }
        }
      }
      const key = `${request.ip}:${pathOnly}`;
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
