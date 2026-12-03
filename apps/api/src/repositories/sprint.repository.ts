import type { SprintStatus } from '../../../../generated/prisma/enums.js';
import { prisma } from '../lib/prisma.js';

export const sprintRepository = {
  async findByProject(projectId: string) {
    return prisma.sprint.findMany({
      where: { projectId },
      include: {
        _count: { select: { tasks: true } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });
  },

  async findById(sprintId: string) {
    return prisma.sprint.findUnique({ where: { id: sprintId } });
  },

  async findActiveInProject(projectId: string) {
    return prisma.sprint.findFirst({
      where: { projectId, status: 'ACTIVE' },
    });
  },

  async create(data: {
    projectId: string;
    name: string;
    goal: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    return prisma.sprint.create({
      data,
      include: { _count: { select: { tasks: true } } },
    });
  },

  async updateStatus(sprintId: string, status: SprintStatus, startDate?: Date, endDate?: Date) {
    return prisma.sprint.update({
      where: { id: sprintId },
      data: {
        status,
        ...(startDate !== undefined ? { startDate } : {}),
        ...(endDate !== undefined ? { endDate } : {}),
      },
    });
  },

  async closeAndMoveUnfinishedToBacklog(sprintId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.task.updateMany({
        where: {
          sprintId,
          status: { in: ['TODO', 'IN_PROGRESS'] },
        },
        data: { sprintId: null },
      });

      return tx.sprint.update({
        where: { id: sprintId },
        data: { status: 'CLOSED', endDate: new Date() },
      });
    });
  },
};
