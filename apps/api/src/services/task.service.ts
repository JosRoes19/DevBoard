import type { TaskPriority, TaskStatus } from '../../../../generated/prisma/enums.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../domain/errors.js';
import { projectRepository } from '../repositories/project.repository.js';
import { sprintRepository } from '../repositories/sprint.repository.js';
import { taskRepository } from '../repositories/task.repository.js';
import { requireProjectMember } from './project.service.js';

async function validateTaskReferences(
  projectId: string,
  ownerId: string,
  refs: { sprintId?: string | null; assigneeId?: string | null; groupId?: string | null },
): Promise<void> {
  if (refs.sprintId !== undefined && refs.sprintId !== null) {
    const sprint = await sprintRepository.findById(refs.sprintId);
    if (!sprint || sprint.projectId !== projectId) {
      throw new BadRequestError(
        'Sprint does not belong to this project',
        'INVALID_SPRINT',
      );
    }
  }

  if (refs.assigneeId !== undefined && refs.assigneeId !== null) {
    if (refs.assigneeId !== ownerId) {
      const membership = await projectRepository.findMembership(
        projectId,
        refs.assigneeId,
      );
      if (!membership) {
        throw new BadRequestError(
          'Assignee must be a member of this project',
          'INVALID_ASSIGNEE',
        );
      }
    }
  }

  if (refs.groupId !== undefined && refs.groupId !== null) {
    const group = await projectRepository.findGroupById(refs.groupId);
    if (!group || group.projectId !== projectId) {
      throw new BadRequestError(
        'Group does not belong to this project',
        'INVALID_GROUP',
      );
    }
  }
}

export const taskService = {
  async listByProject(
    projectId: string,
    userId: string,
    filters: {
      q?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      sprintId?: string | null;
    },
  ) {
    await requireProjectMember(projectId, userId);
    return taskRepository.findByProject(projectId, filters);
  },

  async getById(taskId: string, userId: string) {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }
    await requireProjectMember(task.projectId, userId);
    return task;
  },

  async create(
    projectId: string,
    userId: string,
    input: {
      title: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      tags?: string[];
      sprintId?: string | null;
      assigneeId?: string | null;
      groupId?: string | null;
    },
  ) {
    const { project } = await requireProjectMember(projectId, userId);
    await validateTaskReferences(projectId, project.ownerId, {
      sprintId: input.sprintId,
      assigneeId: input.assigneeId,
      groupId: input.groupId,
    });
    return taskRepository.createWithNextCode({
      projectId,
      title: input.title.trim(),
      description: input.description ?? '',
      status: input.status ?? 'TODO',
      priority: input.priority ?? 'MEDIUM',
      tags: input.tags ?? [],
      sprintId: input.sprintId ?? null,
      assigneeId: input.assigneeId ?? null,
      groupId: input.groupId ?? null,
    });
  },

  async update(
    taskId: string,
    userId: string,
    input: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      tags?: string[];
      sprintId?: string | null;
      assigneeId?: string | null;
      groupId?: string | null;
    },
  ) {
    const existing = await taskRepository.findById(taskId);
    if (!existing) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }
    const { project } = await requireProjectMember(existing.projectId, userId);
    await validateTaskReferences(existing.projectId, project.ownerId, {
      sprintId: input.sprintId,
      assigneeId: input.assigneeId,
      groupId: input.groupId,
    });

    return taskRepository.updateTask(taskId, {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.tags !== undefined ? { tags: input.tags } : {}),
      ...(input.sprintId !== undefined ? { sprintId: input.sprintId } : {}),
      ...(input.assigneeId !== undefined ? { assigneeId: input.assigneeId } : {}),
      ...(input.groupId !== undefined ? { groupId: input.groupId } : {}),
    });
  },

  async move(
    taskId: string,
    userId: string,
    input: {
      status: TaskStatus;
      position: number;
      sprintId?: string | null;
    },
  ) {
    const existing = await taskRepository.findById(taskId);
    if (!existing) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }
    const { project } = await requireProjectMember(existing.projectId, userId);
    await validateTaskReferences(existing.projectId, project.ownerId, {
      sprintId: input.sprintId,
    });

    return taskRepository.updateTask(taskId, {
      status: input.status,
      position: input.position,
      ...(input.sprintId !== undefined ? { sprintId: input.sprintId } : {}),
    });
  },

  async remove(taskId: string, userId: string) {
    const existing = await taskRepository.findById(taskId);
    if (!existing) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }
    await requireProjectMember(existing.projectId, userId);
    await taskRepository.deleteTask(taskId);
  },

  async addComment(taskId: string, userId: string, content: string) {
    const existing = await taskRepository.findById(taskId);
    if (!existing) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }
    await requireProjectMember(existing.projectId, userId);
    return taskRepository.addComment(taskId, userId, content.trim());
  },

  async removeComment(commentId: string, userId: string) {
    const comment = await taskRepository.findCommentById(commentId);
    if (!comment) {
      throw new NotFoundError('Comment not found', 'COMMENT_NOT_FOUND');
    }
    await requireProjectMember(comment.task.projectId, userId);
    if (comment.authorId !== userId) {
      throw new ForbiddenError('You can only delete your own comments', 'COMMENT_FORBIDDEN');
    }
    await taskRepository.deleteComment(commentId);
  },

  async getProjectReports(projectId: string, userId: string) {
    await requireProjectMember(projectId, userId);
    const tasks = await taskRepository.findByProject(projectId, {});

    const todoCount = tasks.filter((t) => t.status === 'TODO').length;
    const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
    const inReviewCount = tasks.filter((t) => t.status === 'IN_REVIEW').length;
    const doneCount = tasks.filter((t) => t.status === 'DONE').length;
    const highPriorityOpen = tasks.filter(
      (t) => t.priority === 'HIGH' && t.status !== 'DONE',
    ).length;

    return {
      totalTasks: tasks.length,
      completedTasks: doneCount,
      completionRate: tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0,
      highPriorityOpen,
      byStatus: {
        TODO: todoCount,
        IN_PROGRESS: inProgressCount,
        IN_REVIEW: inReviewCount,
        DONE: doneCount,
      },
    };
  },
};
