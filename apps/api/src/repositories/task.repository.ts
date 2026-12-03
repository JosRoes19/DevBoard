import type { TaskPriority, TaskStatus } from '../../../../generated/prisma/enums.js';
import { prisma } from '../lib/prisma.js';

const taskInclude = {
  assignee: {
    select: { id: true, name: true, email: true, avatarColor: true },
  },
  group: {
    select: { id: true, name: true, color: true },
  },
  sprint: {
    select: { id: true, name: true, status: true },
  },
  _count: {
    select: { comments: true },
  },
} as const;

export const taskRepository = {
  async findByProject(
    projectId: string,
    filters: {
      q?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      sprintId?: string | null;
    },
  ) {
    return prisma.task.findMany({
      where: {
        projectId,
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.priority ? { priority: filters.priority } : {}),
        ...(filters.sprintId !== undefined ? { sprintId: filters.sprintId } : {}),
        ...(filters.q
          ? {
              OR: [
                { title: { contains: filters.q, mode: 'insensitive' } },
                { code: { contains: filters.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: taskInclude,
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });
  },

  async findById(taskId: string) {
    return prisma.task.findUnique({
      where: { id: taskId },
      include: {
        ...taskInclude,
        comments: {
          include: {
            author: {
              select: { id: true, name: true, email: true, avatarColor: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  },

  async createWithNextCode(data: {
    projectId: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    tags: string[];
    sprintId: string | null;
    assigneeId: string | null;
    groupId: string | null;
  }) {
    return prisma.$transaction(async (tx) => {
      const updatedProject = await tx.project.update({
        where: { id: data.projectId },
        data: { taskCounter: { increment: 1 } },
        select: { key: true, taskCounter: true },
      });

      const lastTask = await tx.task.findFirst({
        where: { projectId: data.projectId, status: data.status },
        orderBy: { position: 'desc' },
        select: { position: true },
      });

      const codeNumber = 100 + updatedProject.taskCounter;
      const code = `${updatedProject.key}-${codeNumber}`;
      const position = (lastTask?.position ?? 0) + 1000;

      return tx.task.create({
        data: {
          code,
          title: data.title,
          description: data.description,
          status: data.status,
          priority: data.priority,
          position,
          tags: data.tags,
          projectId: data.projectId,
          sprintId: data.sprintId,
          assigneeId: data.assigneeId,
          groupId: data.groupId,
        },
        include: taskInclude,
      });
    });
  },

  async updateTask(
    taskId: string,
    data: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      tags?: string[];
      sprintId?: string | null;
      assigneeId?: string | null;
      groupId?: string | null;
      position?: number;
    },
  ) {
    return prisma.task.update({
      where: { id: taskId },
      data,
      include: taskInclude,
    });
  },

  async deleteTask(taskId: string) {
    return prisma.task.delete({ where: { id: taskId } });
  },

  async addComment(taskId: string, authorId: string, content: string) {
    return prisma.comment.create({
      data: { taskId, authorId, content },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatarColor: true },
        },
      },
    });
  },

  async findCommentById(commentId: string) {
    return prisma.comment.findUnique({
      where: { id: commentId },
      include: { task: { select: { projectId: true } } },
    });
  },

  async deleteComment(commentId: string) {
    return prisma.comment.delete({ where: { id: commentId } });
  },
};
