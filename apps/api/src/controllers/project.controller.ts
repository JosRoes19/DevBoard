import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { projectService } from '../services/project.service.js';

const projectIdParams = z.object({ projectId: z.string().min(1) });
const memberParams = z.object({ projectId: z.string().min(1), userId: z.string().min(1) });
const roleParams = z.object({ projectId: z.string().min(1), roleId: z.string().min(1) });
const groupParams = z.object({ projectId: z.string().min(1), groupId: z.string().min(1) });
const groupMemberParams = z.object({
  projectId: z.string().min(1),
  groupId: z.string().min(1),
  userId: z.string().min(1),
});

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

const updateMemberSchema = z.object({
  role: z.enum(['ADMIN', 'DEVELOPER']).optional(),
  customRoleId: z.string().nullable().optional(),
});

const createRoleOrGroupSchema = z.object({
  name: z.string().trim().min(2).max(40),
  color: z.enum(['indigo', 'emerald', 'amber', 'neutral']).optional(),
});

const addGroupMemberSchema = z.object({
  userId: z.string().min(1),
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

  async updateMember(request: FastifyRequest, reply: FastifyReply) {
    const { projectId, userId } = memberParams.parse(request.params);
    const body = updateMemberSchema.parse(request.body);
    const member = await projectService.updateMember(
      projectId,
      request.user.sub,
      userId,
      body,
    );
    return reply.send({ member });
  },

  async createCustomRole(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectIdParams.parse(request.params);
    const body = createRoleOrGroupSchema.parse(request.body);
    const role = await projectService.createCustomRole(projectId, request.user.sub, body);
    return reply.status(201).send({ role });
  },

  async deleteCustomRole(request: FastifyRequest, reply: FastifyReply) {
    const { projectId, roleId } = roleParams.parse(request.params);
    await projectService.deleteCustomRole(projectId, request.user.sub, roleId);
    return reply.status(204).send();
  },

  async createGroup(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = projectIdParams.parse(request.params);
    const body = createRoleOrGroupSchema.parse(request.body);
    const group = await projectService.createGroup(projectId, request.user.sub, body);
    return reply.status(201).send({ group });
  },

  async deleteGroup(request: FastifyRequest, reply: FastifyReply) {
    const { projectId, groupId } = groupParams.parse(request.params);
    await projectService.deleteGroup(projectId, request.user.sub, groupId);
    return reply.status(204).send();
  },

  async addGroupMember(request: FastifyRequest, reply: FastifyReply) {
    const { projectId, groupId } = groupParams.parse(request.params);
    const body = addGroupMemberSchema.parse(request.body);
    const member = await projectService.addGroupMember(
      projectId,
      request.user.sub,
      groupId,
      body.userId,
    );
    return reply.status(201).send({ member });
  },

  async removeGroupMember(request: FastifyRequest, reply: FastifyReply) {
    const { projectId, groupId, userId } = groupMemberParams.parse(request.params);
    await projectService.removeGroupMember(projectId, request.user.sub, groupId, userId);
    return reply.status(204).send();
  },
};
