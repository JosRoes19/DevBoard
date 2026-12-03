import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { taskService } from '../services/task.service.js';

const projectParams = z.object({ projectId: z.string().min(1) });
const taskParams = z.object({ taskId: z.string().min(1) });
const commentParams = z.object({ commentId: z.string().min(1) });

const listQuerySchema = z.object({
  q: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  sprintId: z.string().optional(),
});

const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().max(10000).optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  tags: z.array(z.string().trim().min(1).max(24)).max(8).optional(),
  sprintId: z.string().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
  groupId: z.string().nullable().optional(),
});

const updateTaskSchema = createTaskSchema.partial();

const moveTaskSchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']),
  position: z.number().finite(),
  sprintId: z.string().nullable().optional(),
});

const addCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
});

export const taskController = {
  async listByProject(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectParams.parse(request.params);
    const query = listQuerySchema.parse(request.query);
    const sprintId =
      query.sprintId === 'backlog' ? null : query.sprintId;
    const tasks = await taskService.listByProject(projectId, request.user.sub, {
      q: query.q,
      status: query.status,
      priority: query.priority,
      sprintId,
    });
    return reply.send({ tasks });
  },

  async getById(request: FastifyRequest, reply: FastifyReply) {
    const { taskId } = taskParams.parse(request.params);
    const task = await taskService.getById(taskId, request.user.sub);
    return reply.send({ task });
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectParams.parse(request.params);
    const body = createTaskSchema.parse(request.body);
    const task = await taskService.create(projectId, request.user.sub, body);
    return reply.status(201).send({ task });
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { taskId } = taskParams.parse(request.params);
    const body = updateTaskSchema.parse(request.body);
    const task = await taskService.update(taskId, request.user.sub, body);
    return reply.send({ task });
  },

  async move(request: FastifyRequest, reply: FastifyReply) {
    const { taskId } = taskParams.parse(request.params);
    const body = moveTaskSchema.parse(request.body);
    const task = await taskService.move(taskId, request.user.sub, body);
    return reply.send({ task });
  },

  async remove(request: FastifyRequest, reply: FastifyReply) {
    const { taskId } = taskParams.parse(request.params);
    await taskService.remove(taskId, request.user.sub);
    return reply.status(204).send();
  },

  async addComment(request: FastifyRequest, reply: FastifyReply) {
    const { taskId } = taskParams.parse(request.params);
    const body = addCommentSchema.parse(request.body);
    const comment = await taskService.addComment(taskId, request.user.sub, body.content);
    return reply.status(201).send({ comment });
  },

  async removeComment(request: FastifyRequest, reply: FastifyReply) {
    const { commentId } = commentParams.parse(request.params);
    await taskService.removeComment(commentId, request.user.sub);
    return reply.status(204).send();
  },

  async reports(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectParams.parse(request.params);
    const report = await taskService.getProjectReports(projectId, request.user.sub);
    return reply.send({ report });
  },
};
