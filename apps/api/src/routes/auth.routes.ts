import type { FastifyInstance } from 'fastify';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../lib/auth.js';

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/register', authController.register);
  app.post('/login', authController.login);
  app.post('/logout', { preHandler: [authenticate] }, authController.logout);
  app.get('/me', { preHandler: [authenticate] }, authController.me);
  app.patch('/me', { preHandler: [authenticate] }, authController.updateProfile);
  app.post('/change-password', { preHandler: [authenticate] }, authController.changePassword);
}
