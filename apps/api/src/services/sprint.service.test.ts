import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError, ConflictError } from '../domain/errors.js';
import { sprintRepository } from '../repositories/sprint.repository.js';
import { requireProjectMember } from './project.service.js';
import { sprintService } from './sprint.service.js';

vi.mock('../repositories/sprint.repository.js', () => ({
  sprintRepository: {
    findByProject: vi.fn(),
    findById: vi.fn(),
    findActiveInProject: vi.fn(),
    create: vi.fn(),
    updateStatus: vi.fn(),
    closeAndMoveUnfinishedToBacklog: vi.fn(),
  },
}));

vi.mock('./project.service.js', () => ({
  requireProjectMember: vi.fn(),
}));

describe('sprintService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireProjectMember).mockResolvedValue({} as never);
  });

  it('prevents starting a sprint if another sprint is already active', async () => {
    vi.mocked(sprintRepository.findById).mockResolvedValue({
      id: 'sp-2',
      name: 'Sprint 15',
      goal: '',
      status: 'PLANNED',
      startDate: null,
      endDate: null,
      projectId: 'proj-1',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(sprintRepository.findActiveInProject).mockResolvedValue({
      id: 'sp-1',
      name: 'Sprint 14',
      goal: '',
      status: 'ACTIVE',
      startDate: new Date(),
      endDate: new Date(),
      projectId: 'proj-1',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(sprintService.start('sp-2', 'user-1')).rejects.toBeInstanceOf(ConflictError);
  });

  it('rejects closing a sprint that is not active', async () => {
    vi.mocked(sprintRepository.findById).mockResolvedValue({
      id: 'sp-2',
      name: 'Sprint 15',
      goal: '',
      status: 'PLANNED',
      startDate: null,
      endDate: null,
      projectId: 'proj-1',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(sprintService.close('sp-2', 'user-1')).rejects.toBeInstanceOf(BadRequestError);
  });
});
