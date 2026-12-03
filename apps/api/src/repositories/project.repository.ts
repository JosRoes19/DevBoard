import type { ProjectRole } from '../../../../generated/prisma/enums.js';
import { prisma } from '../lib/prisma.js';

export const projectRepository = {
  async findAllForUser(userId: string) {
    return prisma.project.findMany({
      where: {
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarColor: true },
            },
          },
        },
        sprints: {
          where: { status: 'ACTIVE' },
          take: 1,
        },
        _count: {
          select: { tasks: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async findById(projectId: string) {
    return prisma.project.findUnique({
      where: { id: projectId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarColor: true },
            },
          },
          orderBy: { joinedAt: 'asc' },
        },
        _count: {
          select: { tasks: true, sprints: true },
        },
      },
    });
  },

  async findByKey(key: string) {
    return prisma.project.findUnique({ where: { key } });
  },

  async findMembership(projectId: string, userId: string) {
    return prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
  },

  async createProject(data: {
    name: string;
    key: string;
    description: string;
    accentColor: string;
    ownerId: string;
  }) {
    return prisma.project.create({
      data: {
        name: data.name,
        key: data.key,
        description: data.description,
        accentColor: data.accentColor,
        ownerId: data.ownerId,
        members: {
          create: { userId: data.ownerId, role: 'ADMIN' },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarColor: true },
            },
          },
        },
        _count: { select: { tasks: true } },
      },
    });
  },

  async updateProject(
    projectId: string,
    data: { name?: string; key?: string; description?: string; accentColor?: string },
  ) {
    return prisma.project.update({
      where: { id: projectId },
      data,
    });
  },

  async deleteProject(projectId: string) {
    return prisma.project.delete({ where: { id: projectId } });
  },

  async addMember(projectId: string, userId: string, role: ProjectRole) {
    return prisma.projectMember.create({
      data: { projectId, userId, role },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarColor: true },
        },
      },
    });
  },

  async removeMember(projectId: string, userId: string) {
    return prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId } },
    });
  },
};
