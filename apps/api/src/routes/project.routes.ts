import type { FastifyInstance } from 'fastify';
import { projectController } from '../controllers/project.controller.js';
import { authenticate } from '../lib/auth.js';

export async function projectRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  app.get('/', projectController.list);
  app.post('/', projectController.create);
  app.get('/:projectId', projectController.getById);
  app.patch('/:projectId', projectController.update);
  app.delete('/:projectId', projectController.remove);
  app.post('/:projectId/members', projectController.addMember);
  app.delete('/:projectId/members/:userId', projectController.removeMember);
}
