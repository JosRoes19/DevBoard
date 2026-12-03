import type { FastifyRequest } from 'fastify';
import { UnauthorizedError } from '../domain/errors.js';
import { authRepository } from '../repositories/auth.repository.js';

export interface JwtUserPayload {
  sub: string;
  email: string;
  name: string;
  tokenVersion?: number;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtUserPayload;
    user: JwtUserPayload;
  }
}

/** Fastify preHandler hook that verifies the Bearer JWT and checks `tokenVersion`. */
export async function authenticate(request: FastifyRequest): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    throw new UnauthorizedError('Invalid or missing authentication token');
  }

  const dbUser = await authRepository.findTokenVersion(request.user.sub);
  if (!dbUser || (request.user.tokenVersion ?? 0) !== dbUser.tokenVersion) {
    throw new UnauthorizedError('Session has been revoked', 'TOKEN_REVOKED');
  }
}
