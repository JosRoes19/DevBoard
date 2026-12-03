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
  app.patch('/:projectId/members/:userId', projectController.updateMember);
  app.delete('/:projectId/members/:userId', projectController.removeMember);
  app.post('/:projectId/roles', projectController.createCustomRole);
  app.delete('/:projectId/roles/:roleId', projectController.deleteCustomRole);
  app.post('/:projectId/groups', projectController.createGroup);
  app.delete('/:projectId/groups/:groupId', projectController.deleteGroup);
  app.post('/:projectId/groups/:groupId/members', projectController.addGroupMember);
  app.delete('/:projectId/groups/:groupId/members/:userId', projectController.removeGroupMember);
}
