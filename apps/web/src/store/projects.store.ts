import { create } from 'zustand';
import type {
  ProjectMemberSummary,
  ProjectSummary,
} from '@/components/molecules/ProjectCard';
import { apiRequest } from '@/lib/api';
import { useSprintsStore } from '@/store/sprints.store';
import { useTasksStore } from '@/store/tasks.store';

export interface CreateProjectPayload {
  key: string;
  name: string;
  description: string;
  accentColor: ProjectSummary['accentColor'];
}

interface ProjectsState {
  projects: ProjectSummary[];
  activeProjectId: string;
  searchQuery: string;
  isLoading: boolean;
  fetchProjects: () => Promise<void>;
  selectProject: (projectId: string) => void;
  createProject: (payload: CreateProjectPayload) => ProjectSummary;
  updateProject: (
    projectId: string,
    payload: {
      name: string;
      key: string;
      description?: string;
      accentColor?: ProjectSummary['accentColor'];
    },
  ) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  addProjectMember: (
    projectId: string,
    payload: { email: string; role: 'ADMIN' | 'DEVELOPER' },
  ) => Promise<void>;
  removeProjectMember: (projectId: string, userId: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
}

interface ApiProjectDto {
  id: string;
  key: string;
  name: string;
  description: string;
  accentColor?: string;
  ownerId?: string;
  members?: ProjectMemberSummary[];
  sprints?: Array<{ name: string; status: string }>;
  _count?: { tasks: number };
}

const ACCENTS: ProjectSummary['accentColor'][] = ['indigo', 'emerald', 'amber'];

function isAccentColor(val?: string): val is ProjectSummary['accentColor'] {
  return val === 'indigo' || val === 'emerald' || val === 'amber';
}

function mapApiProject(dto: ApiProjectDto, idx: number): ProjectSummary {
  const activeSprint = dto.sprints?.[0];
  return {
    id: dto.id,
    key: dto.key,
    name: dto.name,
    description: dto.description,
    taskCount: dto._count?.tasks ?? 0,
    sprintLabel: activeSprint ? `${activeSprint.name} · Activo` : 'Backlog',
    accentColor: isAccentColor(dto.accentColor)
      ? dto.accentColor
      : (ACCENTS[idx % ACCENTS.length] ?? 'indigo'),
    ownerInitials: dto.key.slice(0, 2),
    ownerId: dto.ownerId,
    members: dto.members ?? [],
  };
}

const INITIAL_PROJECTS: ProjectSummary[] = [
  {
    id: 'proj-dev',
    key: 'DEV',
    name: 'DevBoard Core',
    description: 'Plataforma Kanban SaaS con React, Fastify y Prisma.',
    taskCount: 24,
    sprintLabel: 'Sprint 14 · 65%',
    accentColor: 'indigo',
    ownerInitials: 'DB',
    ownerId: 'demo-admin',
    members: [
      {
        id: 'mem-1',
        userId: 'demo-admin',
        role: 'ADMIN',
        user: { id: 'demo-admin', name: 'Dev Board', email: 'admin@devboard.dev', avatarColor: '#6366F1' },
      },
      {
        id: 'mem-2',
        userId: 'demo-qa',
        role: 'DEVELOPER',
        user: { id: 'demo-qa', name: 'QA Team', email: 'qa@devboard.dev', avatarColor: '#10B981' },
      },
      {
        id: 'mem-3',
        userId: 'demo-be',
        role: 'DEVELOPER',
        user: { id: 'demo-be', name: 'Backend Team', email: 'backend@devboard.dev', avatarColor: '#F59E0B' },
      },
    ],
  },
  {
    id: 'proj-api',
    key: 'API',
    name: 'Auth & Gateway',
    description: 'Microservicio JWT, rate-limiting y webhooks.',
    taskCount: 14,
    sprintLabel: 'Sprint 6 · 82%',
    accentColor: 'emerald',
    ownerInitials: 'DB',
  },
  {
    id: 'proj-mob',
    key: 'MOB',
    name: 'DevBoard Mobile',
    description: 'Cliente React Native para notificaciones y triage.',
    taskCount: 9,
    sprintLabel: 'Backlog · 20%',
    accentColor: 'amber',
    ownerInitials: 'DB',
  },
];

const hasStoredSession =
  typeof window !== 'undefined' && Boolean(localStorage.getItem('devboard_token'));

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  projects: hasStoredSession ? [] : INITIAL_PROJECTS,
  activeProjectId: hasStoredSession ? '' : (INITIAL_PROJECTS[0]?.id ?? 'proj-dev'),
  searchQuery: '',
  isLoading: false,

  fetchProjects: async () => {
    if (!localStorage.getItem('devboard_token')) return;
    set({ isLoading: true });
    try {
      const data = await apiRequest<{ projects: ApiProjectDto[] }>('/projects');
      const mapped = data.projects.map(mapApiProject);
      const currentActive = get().activeProjectId;
      const hasCurrent = mapped.some((p) => p.id === currentActive);
      set({
        projects: mapped,
        activeProjectId: hasCurrent ? currentActive : (mapped[0]?.id ?? ''),
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  selectProject: (projectId) => {
    if (
      projectId !== get().activeProjectId &&
      typeof window !== 'undefined' &&
      localStorage.getItem('devboard_token')
    ) {
      useTasksStore.setState({ tasks: [] });
      useSprintsStore.setState({ sprints: [] });
    }
    set({ activeProjectId: projectId });
  },

  createProject: (payload) => {
    const tempId = `proj-${Date.now()}`;
    const newProject: ProjectSummary = {
      id: tempId,
      key: payload.key.toUpperCase(),
      name: payload.name,
      description: payload.description,
      taskCount: 0,
      sprintLabel: 'Backlog · 0%',
      accentColor: payload.accentColor,
      ownerInitials: 'DB',
    };

    set((state) => ({
      projects: [...state.projects, newProject],
      activeProjectId: newProject.id,
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest<{ project: ApiProjectDto }>('/projects', {
        method: 'POST',
        body: {
          name: payload.name,
          key: payload.key.toUpperCase(),
          description: payload.description,
          accentColor: payload.accentColor,
        },
      })
        .then(({ project }) => {
          set((state) => ({
            projects: state.projects.map((p) =>
              p.id === tempId ? mapApiProject(project, state.projects.length) : p,
            ),
            activeProjectId: state.activeProjectId === tempId ? project.id : state.activeProjectId,
          }));
        })
        .catch(() => {
          set((state) => ({
            projects: state.projects.filter((p) => p.id !== tempId),
          }));
        });
    }

    return newProject;
  },

  updateProject: async (projectId, payload) => {
    const prevProjects = get().projects;
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              name: payload.name.trim() || project.name,
              key: payload.key.trim().toUpperCase() || project.key,
              ...(payload.description !== undefined
                ? { description: payload.description.trim() }
                : {}),
              ...(payload.accentColor !== undefined
                ? { accentColor: payload.accentColor }
                : {}),
            }
          : project,
      ),
    }));

    if (localStorage.getItem('devboard_token')) {
      try {
        await apiRequest(`/projects/${projectId}`, {
          method: 'PATCH',
          body: {
            name: payload.name.trim(),
            key: payload.key.trim().toUpperCase(),
            ...(payload.description !== undefined
              ? { description: payload.description.trim() }
              : {}),
            ...(payload.accentColor !== undefined
              ? { accentColor: payload.accentColor }
              : {}),
          },
        });
      } catch (err) {
        set({ projects: prevProjects });
        throw err;
      }
    }
  },

  deleteProject: async (projectId) => {
    if (localStorage.getItem('devboard_token')) {
      await apiRequest(`/projects/${projectId}`, {
        method: 'DELETE',
      });
    }
    set((state) => {
      const remaining = state.projects.filter((p) => p.id !== projectId);
      const nextActive =
        state.activeProjectId === projectId
          ? (remaining[0]?.id ?? '')
          : state.activeProjectId;
      return {
        projects: remaining,
        activeProjectId: nextActive,
      };
    });
  },

  addProjectMember: async (projectId, payload) => {
    const data = await apiRequest<{ member: ProjectMemberSummary }>(
      `/projects/${projectId}/members`,
      {
        method: 'POST',
        body: payload,
      },
    );
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? { ...project, members: [...(project.members ?? []), data.member] }
          : project,
      ),
    }));
  },

  removeProjectMember: async (projectId, userId) => {
    await apiRequest(`/projects/${projectId}/members/${userId}`, {
      method: 'DELETE',
    });
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              members: (project.members ?? []).filter((m) => m.userId !== userId),
            }
          : project,
      ),
    }));
  },

  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
  },
}));
