import type { ProjectRole } from '../../../../generated/prisma/enums.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../domain/errors.js';
import { authRepository } from '../repositories/auth.repository.js';
import { projectRepository } from '../repositories/project.repository.js';

export async function requireProjectMember(projectId: string, userId: string) {
  const project = await projectRepository.findById(projectId);
  if (!project) {
    throw new NotFoundError('Project not found', 'PROJECT_NOT_FOUND');
  }
  const membership = await projectRepository.findMembership(projectId, userId);
  if (!membership && project.ownerId !== userId) {
    throw new ForbiddenError('You do not have access to this project', 'PROJECT_FORBIDDEN');
  }
  return { project, membership };
}

export async function requireProjectAdmin(projectId: string, userId: string) {
  const { project, membership } = await requireProjectMember(projectId, userId);
  const isAdmin = project.ownerId === userId || membership?.role === 'ADMIN';
  if (!isAdmin) {
    throw new ForbiddenError('Admin role required for this action', 'ADMIN_REQUIRED');
  }
  return { project, membership };
}

export const projectService = {
  async listForUser(userId: string) {
    return projectRepository.findAllForUser(userId);
  },

  async getById(projectId: string, userId: string) {
    const { project } = await requireProjectMember(projectId, userId);
    return project;
  },

  async create(
    userId: string,
    input: { name: string; key: string; description?: string; accentColor?: string },
  ) {
    const normalizedKey = input.key.trim().toUpperCase();
    const existing = await projectRepository.findByKey(normalizedKey);
    if (existing) {
      throw new ConflictError(`Project key "${normalizedKey}" is already in use`, 'KEY_TAKEN');
    }

    return projectRepository.createProject({
      name: input.name.trim(),
      key: normalizedKey,
      description: input.description?.trim() ?? '',
      accentColor: input.accentColor ?? 'indigo',
      ownerId: userId,
    });
  },

  async update(
    projectId: string,
    userId: string,
    input: { name?: string; key?: string; description?: string; accentColor?: string },
  ) {
    await requireProjectAdmin(projectId, userId);
    const data: { name?: string; key?: string; description?: string; accentColor?: string } = {};

    if (input.name !== undefined) data.name = input.name.trim();
    if (input.description !== undefined) data.description = input.description.trim();
    if (input.accentColor !== undefined) data.accentColor = input.accentColor;
    if (input.key !== undefined) {
      const normalizedKey = input.key.trim().toUpperCase();
      const existing = await projectRepository.findByKey(normalizedKey);
      if (existing && existing.id !== projectId) {
        throw new ConflictError(`Project key "${normalizedKey}" is already in use`, 'KEY_TAKEN');
      }
      data.key = normalizedKey;
    }

    return projectRepository.updateProject(projectId, data);
  },

  async remove(projectId: string, userId: string) {
    const { project } = await requireProjectAdmin(projectId, userId);
    if (project.ownerId !== userId) {
      throw new ForbiddenError('Only the project owner can delete it', 'OWNER_REQUIRED');
    }
    await projectRepository.deleteProject(projectId);
  },

  async addMember(
    projectId: string,
    actorId: string,
    input: { email: string; role?: ProjectRole },
  ) {
    await requireProjectAdmin(projectId, actorId);
    const targetUser = await authRepository.findByEmail(input.email.trim().toLowerCase());
    if (!targetUser) {
      throw new NotFoundError('User with this email does not exist', 'USER_NOT_FOUND');
    }
    const existing = await projectRepository.findMembership(projectId, targetUser.id);
    if (existing) {
      throw new ConflictError('User is already a member of this project', 'ALREADY_MEMBER');
    }
    return projectRepository.addMember(projectId, targetUser.id, input.role ?? 'DEVELOPER');
  },

  async removeMember(projectId: string, actorId: string, targetUserId: string) {
    const { project } = await requireProjectAdmin(projectId, actorId);
    if (project.ownerId === targetUserId) {
      throw new ForbiddenError('Cannot remove the project owner', 'CANNOT_REMOVE_OWNER');
    }
    const existing = await projectRepository.findMembership(projectId, targetUserId);
    if (!existing) {
      throw new NotFoundError('Member not found in project', 'MEMBER_NOT_FOUND');
    }
    await projectRepository.removeMember(projectId, targetUserId);
  },
};
