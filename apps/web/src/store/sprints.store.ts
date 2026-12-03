import { create } from 'zustand';
import { apiRequest } from '@/lib/api';

export type SprintStatus = 'active' | 'planned' | 'closed';

export interface SprintItem {
  id: string;
  name: string;
  dateRange: string;
  completedPoints: number;
  totalPoints: number;
  status: SprintStatus;
}

export interface CreateSprintPayload {
  name: string;
  dateRange: string;
  startDate?: string;
  endDate?: string;
  totalPoints: number;
}

interface SprintsState {
  sprints: SprintItem[];
  fetchSprints: (projectId: string) => Promise<void>;
  createSprint: (payload: CreateSprintPayload, projectId?: string) => void;
  startSprint: (sprintId: string) => void;
  closeSprint: (sprintId: string) => void;
}

interface ApiSprintDto {
  id: string;
  name: string;
  goal: string;
  status: 'PLANNED' | 'ACTIVE' | 'CLOSED';
  startDate: string | null;
  endDate: string | null;
  _count?: { tasks: number };
}

function mapApiSprint(dto: ApiSprintDto): SprintItem {
  const statusMap: Record<ApiSprintDto['status'], SprintStatus> = {
    ACTIVE: 'active',
    PLANNED: 'planned',
    CLOSED: 'closed',
  };
  const dateRange =
    dto.startDate && dto.endDate
      ? `${dto.startDate.slice(0, 10)} – ${dto.endDate.slice(0, 10)}`
      : 'Por definir';
  return {
    id: dto.id,
    name: dto.name,
    dateRange,
    completedPoints: 0,
    totalPoints: dto._count?.tasks ?? 0,
    status: statusMap[dto.status],
  };
}

const INITIAL_SPRINTS: SprintItem[] = [
  {
    id: 'sprint-14',
    name: 'Sprint 14 — Kanban & Drag/Drop',
    dateRange: '01 Dic – 15 Dic',
    completedPoints: 18,
    totalPoints: 28,
    status: 'active',
  },
  {
    id: 'sprint-15',
    name: 'Sprint 15 — Backlog & Markdown',
    dateRange: '16 Dic – 30 Dic',
    completedPoints: 0,
    totalPoints: 22,
    status: 'planned',
  },
  {
    id: 'sprint-13',
    name: 'Sprint 13 — Auth & Prisma Setup',
    dateRange: '15 Nov – 30 Nov',
    completedPoints: 24,
    totalPoints: 24,
    status: 'closed',
  },
];

const hasStoredSession =
  typeof window !== 'undefined' && Boolean(localStorage.getItem('devboard_token'));

export const useSprintsStore = create<SprintsState>((set, get) => ({
  sprints: hasStoredSession ? [] : INITIAL_SPRINTS,

  fetchSprints: async (projectId) => {
    if (!localStorage.getItem('devboard_token') || !projectId) return;
    try {
      const data = await apiRequest<{ sprints: ApiSprintDto[] }>(`/projects/${projectId}/sprints`);
      set({ sprints: data.sprints.map(mapApiSprint) });
    } catch {
      // Keep existing state on network failure
    }
  },

  createSprint: (payload, projectId) => {
    const tempId = `sprint-${Date.now()}`;
    const newSprint: SprintItem = {
      id: tempId,
      name: payload.name,
      dateRange: payload.dateRange,
      completedPoints: 0,
      totalPoints: payload.totalPoints,
      status: 'planned',
    };
    set((state) => ({ sprints: [newSprint, ...state.sprints] }));

    if (localStorage.getItem('devboard_token') && projectId) {
      void apiRequest<{ sprint: ApiSprintDto }>(`/projects/${projectId}/sprints`, {
        method: 'POST',
        body: {
          name: payload.name,
          ...(payload.startDate
            ? { startDate: new Date(`${payload.startDate}T00:00:00.000Z`).toISOString() }
            : {}),
          ...(payload.endDate
            ? { endDate: new Date(`${payload.endDate}T23:59:59.000Z`).toISOString() }
            : {}),
        },
      }).then(({ sprint }) => {
        set((state) => ({
          sprints: state.sprints.map((s) => (s.id === tempId ? mapApiSprint(sprint) : s)),
        }));
      });
    }
  },

  startSprint: (sprintId) => {
    const prev = get().sprints;
    set((state) => ({
      sprints: state.sprints.map((sprint) => {
        if (sprint.id === sprintId) return { ...sprint, status: 'active' };
        if (sprint.status === 'active') return { ...sprint, status: 'closed' };
        return sprint;
      }),
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest(`/sprints/${sprintId}/start`, { method: 'PATCH' }).catch(() => {
        set({ sprints: prev });
      });
    }
  },

  closeSprint: (sprintId) => {
    const prev = get().sprints;
    set((state) => ({
      sprints: state.sprints.map((sprint) =>
        sprint.id === sprintId ? { ...sprint, status: 'closed' } : sprint,
      ),
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest(`/sprints/${sprintId}/close`, { method: 'PATCH' }).catch(() => {
        set({ sprints: prev });
      });
    }
  },
}));
