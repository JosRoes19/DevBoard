import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { sprintService } from '../services/sprint.service.js';

const projectParams = z.object({ projectId: z.string().min(1) });
const sprintParams = z.object({ sprintId: z.string().min(1) });

const createSprintSchema = z.object({
  name: z.string().trim().min(2).max(80),
  goal: z.string().trim().max(300).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export const sprintController = {
  async listByProject(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectParams.parse(request.params);
    const sprints = await sprintService.listByProject(projectId, request.user.sub);
    return reply.send({ sprints });
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectParams.parse(request.params);
    const body = createSprintSchema.parse(request.body);
    const sprint = await sprintService.create(projectId, request.user.sub, body);
    return reply.status(201).send({ sprint });
  },

  async start(request: FastifyRequest, reply: FastifyReply) {
    const { sprintId } = sprintParams.parse(request.params);
    const sprint = await sprintService.start(sprintId, request.user.sub);
    return reply.send({ sprint });
  },

  async close(request: FastifyRequest, reply: FastifyReply) {
    const { sprintId } = sprintParams.parse(request.params);
    const sprint = await sprintService.close(sprintId, request.user.sub);
    return reply.send({ sprint });
  },
};
