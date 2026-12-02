import { create } from 'zustand';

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
  totalPoints: number;
}

interface SprintsState {
  sprints: SprintItem[];
  createSprint: (payload: CreateSprintPayload) => void;
  startSprint: (sprintId: string) => void;
  closeSprint: (sprintId: string) => void;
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

export const useSprintsStore = create<SprintsState>((set) => ({
  sprints: INITIAL_SPRINTS,

  createSprint: (payload) => {
    const newSprint: SprintItem = {
      id: `sprint-${Date.now()}`,
      name: payload.name,
      dateRange: payload.dateRange,
      completedPoints: 0,
      totalPoints: payload.totalPoints,
      status: 'planned',
    };
    set((state) => ({ sprints: [newSprint, ...state.sprints] }));
  },

  startSprint: (sprintId) => {
    set((state) => ({
      sprints: state.sprints.map((sprint) => {
        if (sprint.id === sprintId) return { ...sprint, status: 'active' };
        if (sprint.status === 'active') return { ...sprint, status: 'closed' };
        return sprint;
      }),
    }));
  },

  closeSprint: (sprintId) => {
    set((state) => ({
      sprints: state.sprints.map((sprint) =>
        sprint.id === sprintId ? { ...sprint, status: 'closed' } : sprint,
      ),
    }));
  },
}));
