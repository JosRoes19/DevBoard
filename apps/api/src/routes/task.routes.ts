import type { FastifyInstance } from 'fastify';
import { taskController } from '../controllers/task.controller.js';
import { authenticate } from '../lib/auth.js';

export async function taskRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  app.get('/projects/:projectId/tasks', taskController.listByProject);
  app.post('/projects/:projectId/tasks', taskController.create);
  app.get('/projects/:projectId/reports', taskController.reports);

  app.get('/tasks/:taskId', taskController.getById);
  app.patch('/tasks/:taskId', taskController.update);
  app.patch('/tasks/:taskId/move', taskController.move);
  app.delete('/tasks/:taskId', taskController.remove);

  app.post('/tasks/:taskId/comments', taskController.addComment);
  app.delete('/comments/:commentId', taskController.removeComment);
}
