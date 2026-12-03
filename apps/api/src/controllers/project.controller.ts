import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { projectService } from '../services/project.service.js';

const projectIdParams = z.object({ projectId: z.string().min(1) });
const memberParams = z.object({ projectId: z.string().min(1), userId: z.string().min(1) });

const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(80),
  key: z.string().trim().min(2).max(6).regex(/^[A-Za-z0-9]+$/, 'Key must be alphanumeric'),
  description: z.string().trim().max(500).optional(),
  accentColor: z.enum(['indigo', 'emerald', 'amber']).optional(),
});

const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  key: z.string().trim().min(2).max(6).regex(/^[A-Za-z0-9]+$/).optional(),
  description: z.string().trim().max(500).optional(),
  accentColor: z.enum(['indigo', 'emerald', 'amber']).optional(),
});

const addMemberSchema = z.object({
  email: z.string().trim().email(),
  role: z.enum(['ADMIN', 'DEVELOPER']).optional(),
});

export const projectController = {
  async list(request: FastifyRequest, reply: FastifyReply) {
    const projects = await projectService.listForUser(request.user.sub);
    return reply.send({ projects });
  },

  async getById(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectIdParams.parse(request.params);
    const project = await projectService.getById(projectId, request.user.sub);
    return reply.send({ project });
  },

  async create(request: FastifyRequest, reply: FastifyReply) {
    const body = createProjectSchema.parse(request.body);
    const project = await projectService.create(request.user.sub, body);
    return reply.status(201).send({ project });
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectIdParams.parse(request.params);
    const body = updateProjectSchema.parse(request.body);
    const project = await projectService.update(projectId, request.user.sub, body);
    return reply.send({ project });
  },

  async remove(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectIdParams.parse(request.params);
    await projectService.remove(projectId, request.user.sub);
    return reply.status(204).send();
  },

  async addMember(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectIdParams.parse(request.params);
    const body = addMemberSchema.parse(request.body);
    const member = await projectService.addMember(projectId, request.user.sub, body);
    return reply.status(201).send({ member });
  },

  async removeMember(request: FastifyRequest, reply: FastifyReply) {
    const { projectId, userId } = memberParams.parse(request.params);
    await projectService.removeMember(projectId, request.user.sub, userId);
    return reply.status(204).send();
  },
};
