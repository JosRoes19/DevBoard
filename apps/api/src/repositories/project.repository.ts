import type { ProjectRole } from '../../../../generated/prisma/enums.js';
import { prisma } from '../lib/prisma.js';

const memberInclude = {
  user: {
    select: { id: true, name: true, email: true, avatarColor: true },
  },
  customRole: {
    select: { id: true, name: true, color: true },
  },
} as const;

const groupInclude = {
  members: {
    include: {
      user: {
        select: { id: true, name: true, email: true, avatarColor: true },
      },
    },
    orderBy: { joinedAt: 'asc' as const },
  },
} as const;

export const projectRepository = {
  async findAllForUser(userId: string) {
    return prisma.project.findMany({
      where: {
        OR: [{ ownerId: userId }, { members: { some: { userId } } }],
      },
      include: {
        members: {
          include: memberInclude,
        },
        customRoles: {
          orderBy: { createdAt: 'asc' },
        },
        groups: {
          include: groupInclude,
          orderBy: { createdAt: 'asc' },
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
          include: memberInclude,
          orderBy: { joinedAt: 'asc' },
        },
        customRoles: {
          orderBy: { createdAt: 'asc' },
        },
        groups: {
          include: groupInclude,
          orderBy: { createdAt: 'asc' },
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
          include: memberInclude,
        },
        customRoles: {
          orderBy: { createdAt: 'asc' },
        },
        groups: {
          include: groupInclude,
          orderBy: { createdAt: 'asc' },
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
      include: memberInclude,
    });
  },

  async updateMember(
    projectId: string,
    userId: string,
    data: { role?: ProjectRole; customRoleId?: string | null },
  ) {
    return prisma.projectMember.update({
      where: { projectId_userId: { projectId, userId } },
      data,
      include: memberInclude,
    });
  },

  async removeMember(projectId: string, userId: string) {
    return prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId } },
    });
  },

  async findCustomRoleById(roleId: string) {
    return prisma.projectCustomRole.findUnique({ where: { id: roleId } });
  },

  async findCustomRoleByName(projectId: string, name: string) {
    return prisma.projectCustomRole.findUnique({
      where: { projectId_name: { projectId, name } },
    });
  },

  async createCustomRole(projectId: string, name: string, color: string) {
    return prisma.projectCustomRole.create({
      data: { projectId, name, color },
    });
  },

  async deleteCustomRole(roleId: string) {
    return prisma.projectCustomRole.delete({ where: { id: roleId } });
  },

  async findGroupById(groupId: string) {
    return prisma.projectGroup.findUnique({
      where: { id: groupId },
      include: groupInclude,
    });
  },

  async findGroupByName(projectId: string, name: string) {
    return prisma.projectGroup.findUnique({
      where: { projectId_name: { projectId, name } },
    });
  },

  async createGroup(projectId: string, name: string, color: string) {
    return prisma.projectGroup.create({
      data: { projectId, name, color },
      include: groupInclude,
    });
  },

  async deleteGroup(groupId: string) {
    return prisma.projectGroup.delete({ where: { id: groupId } });
  },

  async findGroupMember(groupId: string, userId: string) {
    return prisma.projectGroupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });
  },

  async addGroupMember(groupId: string, userId: string) {
    return prisma.projectGroupMember.create({
      data: { groupId, userId },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarColor: true },
        },
      },
    });
  },

  async removeGroupMember(groupId: string, userId: string) {
    return prisma.projectGroupMember.delete({
      where: { groupId_userId: { groupId, userId } },
    });
  },
};
