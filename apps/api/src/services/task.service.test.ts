import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError } from '../domain/errors.js';
import { projectRepository } from '../repositories/project.repository.js';
import { sprintRepository } from '../repositories/sprint.repository.js';
import { taskRepository } from '../repositories/task.repository.js';
import { taskService } from './task.service.js';

vi.mock('../repositories/project.repository.js', () => ({
  projectRepository: {
    findById: vi.fn(),
    findMembership: vi.fn(),
  },
}));

vi.mock('../repositories/sprint.repository.js', () => ({
  sprintRepository: {
    findById: vi.fn(),
  },
}));

vi.mock('../repositories/task.repository.js', () => ({
  taskRepository: {
    findById: vi.fn(),
    createWithNextCode: vi.fn(),
    updateTask: vi.fn(),
  },
}));

describe('taskService security checks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(projectRepository.findById).mockResolvedValue({
      id: 'proj-1',
      ownerId: 'user-1',
    } as never);
    vi.mocked(projectRepository.findMembership).mockResolvedValue(null);
  });

  it('rejects cross-project sprintId on task creation (IDOR protection)', async () => {
    vi.mocked(sprintRepository.findById).mockResolvedValue({
      id: 'sprint-other',
      projectId: 'proj-2',
    } as never);

    await expect(
      taskService.create('proj-1', 'user-1', {
        title: 'Test task',
        sprintId: 'sprint-other',
      }),
    ).rejects.toBeInstanceOf(BadRequestError);

    expect(taskRepository.createWithNextCode).not.toHaveBeenCalled();
  });

  it('rejects non-member assigneeId on task creation', async () => {
    await expect(
      taskService.create('proj-1', 'user-1', {
        title: 'Test task',
        assigneeId: 'outsider-user',
      }),
    ).rejects.toBeInstanceOf(BadRequestError);

    expect(taskRepository.createWithNextCode).not.toHaveBeenCalled();
  });

  it('rejects cross-project sprintId when moving a task', async () => {
    vi.mocked(taskRepository.findById).mockResolvedValue({
      id: 'task-1',
      projectId: 'proj-1',
    } as never);
    vi.mocked(sprintRepository.findById).mockResolvedValue({
      id: 'sprint-other',
      projectId: 'proj-2',
    } as never);

    await expect(
      taskService.move('task-1', 'user-1', {
        status: 'IN_PROGRESS',
        position: 1000,
        sprintId: 'sprint-other',
      }),
    ).rejects.toBeInstanceOf(BadRequestError);

    expect(taskRepository.updateTask).not.toHaveBeenCalled();
  });

  it('allows creating a task with valid same-project sprintId and owner assigneeId', async () => {
    vi.mocked(sprintRepository.findById).mockResolvedValue({
      id: 'sprint-1',
      projectId: 'proj-1',
    } as never);
    vi.mocked(taskRepository.createWithNextCode).mockResolvedValue({
      id: 'task-1',
      code: 'DEV-1',
      title: 'Valid task',
    } as never);

    const task = await taskService.create('proj-1', 'user-1', {
      title: 'Valid task',
      sprintId: 'sprint-1',
      assigneeId: 'user-1',
    });

    expect(task.id).toBe('task-1');
    expect(taskRepository.createWithNextCode).toHaveBeenCalledTimes(1);
  });
});
