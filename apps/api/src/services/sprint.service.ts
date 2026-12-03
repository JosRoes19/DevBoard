import { BadRequestError, ConflictError, NotFoundError } from '../domain/errors.js';
import { sprintRepository } from '../repositories/sprint.repository.js';
import { requireProjectMember } from './project.service.js';

export const sprintService = {
  async listByProject(projectId: string, userId: string) {
    await requireProjectMember(projectId, userId);
    return sprintRepository.findByProject(projectId);
  },

  async create(
    projectId: string,
    userId: string,
    input: { name: string; goal?: string; startDate?: string; endDate?: string },
  ) {
    await requireProjectMember(projectId, userId);
    return sprintRepository.create({
      projectId,
      name: input.name.trim(),
      goal: input.goal?.trim() ?? '',
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      endDate: input.endDate ? new Date(input.endDate) : undefined,
    });
  },

  async start(sprintId: string, userId: string) {
    const sprint = await sprintRepository.findById(sprintId);
    if (!sprint) {
      throw new NotFoundError('Sprint not found', 'SPRINT_NOT_FOUND');
    }
    await requireProjectMember(sprint.projectId, userId);

    if (sprint.status !== 'PLANNED') {
      throw new BadRequestError('Only planned sprints can be started', 'INVALID_SPRINT_STATE');
    }

    const active = await sprintRepository.findActiveInProject(sprint.projectId);
    if (active) {
      throw new ConflictError(
        `Sprint "${active.name}" is already active in this project`,
        'ACTIVE_SPRINT_EXISTS',
      );
    }

    const now = new Date();
    const defaultEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    return sprintRepository.updateStatus(
      sprintId,
      'ACTIVE',
      sprint.startDate ?? now,
      sprint.endDate ?? defaultEnd,
    );
  },

  async close(sprintId: string, userId: string) {
    const sprint = await sprintRepository.findById(sprintId);
    if (!sprint) {
      throw new NotFoundError('Sprint not found', 'SPRINT_NOT_FOUND');
    }
    await requireProjectMember(sprint.projectId, userId);

    if (sprint.status !== 'ACTIVE') {
      throw new BadRequestError('Only active sprints can be closed', 'INVALID_SPRINT_STATE');
    }

    return sprintRepository.closeAndMoveUnfinishedToBacklog(sprintId);
  },
};
