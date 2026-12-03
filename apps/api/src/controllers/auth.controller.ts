import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { authService } from '../services/auth.service.js';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const authController = {
  async register(request: FastifyRequest, reply: FastifyReply) {
    const body = registerSchema.parse(request.body);
    const user = await authService.register(body);
    const tokenVersion = await authService.getTokenVersion(user.id);
    const token = await reply.jwtSign({
      sub: user.id,
      email: user.email,
      name: user.name,
      tokenVersion,
    });
    return reply.status(201).send({ token, user });
  },

  async login(request: FastifyRequest, reply: FastifyReply) {
    const body = loginSchema.parse(request.body);
    const user = await authService.login(body);
    const tokenVersion = await authService.getTokenVersion(user.id);
    const token = await reply.jwtSign({
      sub: user.id,
      email: user.email,
      name: user.name,
      tokenVersion,
    });
    return reply.status(200).send({ token, user });
  },

  async me(request: FastifyRequest, reply: FastifyReply) {
    const user = await authService.getMe(request.user.sub);
    return reply.status(200).send({ user });
  },

  async updateProfile(request: FastifyRequest, reply: FastifyReply) {
    const body = updateProfileSchema.parse(request.body);
    const user = await authService.updateProfile(request.user.sub, body);
    return reply.status(200).send({ user });
  },

  async changePassword(request: FastifyRequest, reply: FastifyReply) {
    const body = changePasswordSchema.parse(request.body);
    const updated = await authService.changePassword(request.user.sub, body);
    const token = await reply.jwtSign({
      sub: updated.id,
      email: updated.email,
      name: updated.name,
      tokenVersion: updated.tokenVersion,
    });
    return reply.status(200).send({
      message: 'Password updated successfully',
      token,
    });
  },

  async logout(request: FastifyRequest, reply: FastifyReply) {
    await authService.logout(request.user.sub);
    return reply.status(200).send({ message: 'Logged out successfully' });
  },
};
