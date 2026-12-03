import type { FastifyInstance } from 'fastify';
import { sprintController } from '../controllers/sprint.controller.js';
import { authenticate } from '../lib/auth.js';

export async function sprintRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  app.get('/projects/:projectId/sprints', sprintController.listByProject);
  app.post('/projects/:projectId/sprints', sprintController.create);
  app.patch('/sprints/:sprintId/start', sprintController.start);
  app.patch('/sprints/:sprintId/close', sprintController.close);
}
