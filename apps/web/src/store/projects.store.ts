import { create } from 'zustand';
import type { ProjectSummary } from '@/components/molecules/ProjectCard';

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
  selectProject: (projectId: string) => void;
  createProject: (payload: CreateProjectPayload) => ProjectSummary;
  updateProject: (projectId: string, payload: { name: string; key: string }) => void;
  setSearchQuery: (query: string) => void;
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

export const useProjectsStore = create<ProjectsState>((set) => ({
  projects: INITIAL_PROJECTS,
  activeProjectId: INITIAL_PROJECTS[0]?.id ?? 'proj-dev',
  searchQuery: '',

  selectProject: (projectId) => {
    set({ activeProjectId: projectId });
  },

  createProject: (payload) => {
    const newProject: ProjectSummary = {
      id: `proj-${Date.now()}`,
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

    return newProject;
  },

  updateProject: (projectId, payload) => {
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              name: payload.name.trim() || project.name,
              key: payload.key.trim().toUpperCase() || project.key,
            }
          : project,
      ),
    }));
  },

  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
  },
}));
