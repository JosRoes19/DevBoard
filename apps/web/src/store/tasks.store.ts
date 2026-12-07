import { create } from 'zustand';
import type { AvatarColor } from '@/components/atoms/Avatar';
import { apiRequest } from '@/lib/api';

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'Alta' | 'Media' | 'Baja';
export type TaskTag =
  | 'Feature'
  | 'Bug'
  | 'Refactor'
  | 'DevOps'
  | 'Backend'
  | 'Setup'
  | 'Auth'
  | 'Reports';

export interface TaskAssignee {
  initials: string;
  label: string;
  color: AvatarColor;
}

export interface TaskComment {
  id: string;
  authorInitials: string;
  authorName: string;
  authorColor: AvatarColor;
  timeAgo: string;
  content: string;
}

export const TEAM_ASSIGNEES: ReadonlyArray<TaskAssignee> = [
  { initials: 'DB', label: 'Dev Board', color: 'indigo' },
  { initials: 'BE', label: 'Backend Team', color: 'amber' },
  { initials: 'QA', label: 'QA Team', color: 'emerald' },
];

export interface TaskGroupBadge {
  id: string;
  name: string;
  color: string;
}

export interface TaskItem {
  id: string;
  code: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  tag: TaskTag;
  assigneeId?: string | null;
  assignee: TaskAssignee;
  groupId?: string | null;
  group?: TaskGroupBadge | null;
  commentsCount: number;
  comments: TaskComment[];
  sprintName: string;
}

export interface CreateTaskPayload {
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  tag: TaskTag;
  assigneeInitials: string;
  assigneeId?: string | null;
  groupId?: string | null;
  sprintName?: string;
}

export interface UpdateTaskPayload {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  tag: TaskTag;
  assigneeInitials: string;
  assigneeId?: string | null;
  groupId?: string | null;
}

interface TasksState {
  tasks: TaskItem[];
  nextNumber: number;
  fetchTasks: (projectId: string, query?: string) => Promise<void>;
  createTask: (payload: CreateTaskPayload) => TaskItem;
  updateTask: (taskId: string, payload: UpdateTaskPayload) => void;
  moveTask: (taskId: string, targetStatus: TaskStatus) => void;
  reorderTask: (activeId: string, overId: string) => void;
  deleteTask: (taskId: string) => void;
  addComment: (taskId: string, content: string) => void;
}

interface ApiTaskDto {
  id: string;
  code: string;
  projectId: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  tags: string[];
  sprint?: { name: string } | null;
  assigneeId?: string | null;
  assignee?: { id: string; name: string; avatarColor?: string } | null;
  groupId?: string | null;
  group?: { id: string; name: string; color: string } | null;
  _count?: { comments: number };
}

const API_TO_LOCAL_STATUS: Record<ApiTaskDto['status'], TaskStatus> = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  IN_REVIEW: 'in_review',
  DONE: 'done',
};

const LOCAL_TO_API_STATUS: Record<TaskStatus, ApiTaskDto['status']> = {
  todo: 'TODO',
  in_progress: 'IN_PROGRESS',
  in_review: 'IN_REVIEW',
  done: 'DONE',
};

const API_TO_LOCAL_PRIORITY: Record<ApiTaskDto['priority'], TaskPriority> = {
  HIGH: 'Alta',
  MEDIUM: 'Media',
  LOW: 'Baja',
};

const LOCAL_TO_API_PRIORITY: Record<TaskPriority, ApiTaskDto['priority']> = {
  Alta: 'HIGH',
  Media: 'MEDIUM',
  Baja: 'LOW',
};

function mapApiTask(dto: ApiTaskDto): TaskItem {
  const firstTag = (dto.tags[0] ?? 'Feature') as TaskTag;
  const initials = dto.assignee?.name
    ? dto.assignee.name
        .split(' ')
        .map((p) => p[0] ?? '')
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'DB';
  return {
    id: dto.id,
    code: dto.code,
    projectId: dto.projectId,
    title: dto.title,
    description: dto.description,
    status: API_TO_LOCAL_STATUS[dto.status],
    priority: API_TO_LOCAL_PRIORITY[dto.priority],
    tag: firstTag,
    assigneeId: dto.assigneeId ?? dto.assignee?.id ?? null,
    assignee: {
      initials,
      label: dto.assignee?.name ?? 'Sin asignar',
      color: 'indigo',
    },
    groupId: dto.groupId ?? dto.group?.id ?? null,
    group: dto.group ?? null,
    commentsCount: dto._count?.comments ?? 0,
    comments: [],
    sprintName: dto.sprint?.name ?? 'Backlog',
  };
}

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'task-101',
    code: 'DEV-101',
    projectId: 'proj-dev',
    title: 'Configurar pipeline CI/CD en GitHub Actions',
    description:
      '### Objetivo\nConfigurar workflow de lint, typecheck, build y tests en cada PR hacia `Dev` y `main`.',
    status: 'todo',
    priority: 'Media',
    tag: 'DevOps',
    assignee: TEAM_ASSIGNEES[2]!,
    commentsCount: 2,
    comments: [
      {
        id: 'c-101-1',
        authorInitials: 'QA',
        authorName: 'QA Team',
        authorColor: 'emerald',
        timeAgo: '3h',
        content: 'Workflow base configurado para ejecutar Vitest en cada pull request.',
      },
      {
        id: 'c-101-2',
        authorInitials: 'DB',
        authorName: 'Dev Board',
        authorColor: 'indigo',
        timeAgo: '1h',
        content: 'Agregado paso de typecheck antes del build de producción.',
      },
    ],
    sprintName: 'Sprint 14',
  },
  {
    id: 'task-102',
    code: 'DEV-102',
    projectId: 'proj-dev',
    title: 'Implementar Drag & Drop persistente con @dnd-kit',
    description:
      '### Criterios de aceptación\nUsar `useSortable` y `DndContext` de `@dnd-kit/core`.\nOptimistic update en Zustand al soltar la tarjeta.\nPersistir nueva columna y orden vía `PATCH /tasks/:id`.',
    status: 'todo',
    priority: 'Alta',
    tag: 'Feature',
    assignee: TEAM_ASSIGNEES[0]!,
    commentsCount: 2,
    comments: [
      {
        id: 'c-102-1',
        authorInitials: 'BE',
        authorName: 'Backend Team',
        authorColor: 'amber',
        timeAgo: '2h',
        content: 'Ya dejé listo el endpoint PATCH /api/tasks/:id/move con validación Zod.',
      },
      {
        id: 'c-102-2',
        authorInitials: 'DB',
        authorName: 'Dev Board',
        authorColor: 'indigo',
        timeAgo: '35m',
        content: 'Perfecto, conecto el optimistic rollback si falla la petición.',
      },
    ],
    sprintName: 'Sprint 14',
  },
  {
    id: 'task-104',
    code: 'DEV-104',
    projectId: 'proj-dev',
    title: 'Integrar editor Markdown con preview en tiempo real',
    description:
      '### Descripción\nAgregar pestañas **Escribir (Markdown)** y **Vista previa** dentro del detalle y modal de tareas.',
    status: 'todo',
    priority: 'Alta',
    tag: 'Feature',
    assignee: TEAM_ASSIGNEES[0]!,
    commentsCount: 1,
    comments: [
      {
        id: 'c-104-1',
        authorInitials: 'DB',
        authorName: 'Dev Board',
        authorColor: 'indigo',
        timeAgo: '4h',
        content: 'Soporte para encabezados, negritas y bloques de código en línea listo.',
      },
    ],
    sprintName: 'Sprint 14',
  },
  {
    id: 'task-103',
    code: 'DEV-103',
    projectId: 'proj-dev',
    title: 'Diseñar esquema de Prisma para Sprints y Tareas',
    description:
      '### Modelos\nDefinir relaciones `Project -> Sprint -> Task -> Comment` con índices por estado y prioridad.',
    status: 'in_progress',
    priority: 'Alta',
    tag: 'Backend',
    assignee: TEAM_ASSIGNEES[1]!,
    commentsCount: 1,
    comments: [
      {
        id: 'c-103-1',
        authorInitials: 'BE',
        authorName: 'Backend Team',
        authorColor: 'amber',
        timeAgo: '5h',
        content: 'Migración inicial validada contra PostgreSQL local.',
      },
    ],
    sprintName: 'Sprint 14',
  },
  {
    id: 'task-105',
    code: 'DEV-105',
    projectId: 'proj-dev',
    title: 'Crear store global en Zustand con optimistic updates',
    description:
      '### Alcance\nSincronizar estado local inmediato y revertir si falla la petición al API.',
    status: 'in_progress',
    priority: 'Baja',
    tag: 'Refactor',
    assignee: TEAM_ASSIGNEES[0]!,
    commentsCount: 0,
    comments: [],
    sprintName: 'Sprint 14',
  },
  {
    id: 'task-100',
    code: 'DEV-100',
    projectId: 'proj-dev',
    title: 'Setup inicial de Vite + TailwindCSS + Dark Mode',
    description:
      '### Completado\nConfiguración de tokens base de Figma y estructura Atomic Design.',
    status: 'done',
    priority: 'Baja',
    tag: 'Setup',
    assignee: TEAM_ASSIGNEES[0]!,
    commentsCount: 0,
    comments: [],
    sprintName: 'Sprint 14',
  },
  {
    id: 'task-099',
    code: 'DEV-099',
    projectId: 'proj-dev',
    title: 'Autenticación JWT + bcrypt en Fastify',
    description:
      '### Completado\nEndpoints `/auth/login` y `/auth/register` con validación Zod.',
    status: 'done',
    priority: 'Media',
    tag: 'Auth',
    assignee: TEAM_ASSIGNEES[2]!,
    commentsCount: 0,
    comments: [],
    sprintName: 'Sprint 14',
  },
  {
    id: 'task-106',
    code: 'DEV-106',
    projectId: 'proj-dev',
    title: 'Notificaciones en tiempo real con WebSockets',
    description:
      '### Objetivo\nEmitir eventos cuando se asigna una tarea o se agrega un comentario nuevo.',
    status: 'todo',
    priority: 'Media',
    tag: 'Feature',
    assignee: TEAM_ASSIGNEES[2]!,
    commentsCount: 0,
    comments: [],
    sprintName: 'Backlog',
  },
  {
    id: 'task-107',
    code: 'DEV-107',
    projectId: 'proj-dev',
    title: 'Exportar métricas de velocidad de Sprint a CSV',
    description:
      '### Objetivo\nGenerar descarga CSV con puntos completados y tareas cerradas por ciclo.',
    status: 'todo',
    priority: 'Baja',
    tag: 'Reports',
    assignee: TEAM_ASSIGNEES[0]!,
    commentsCount: 0,
    comments: [],
    sprintName: 'Backlog',
  },
  {
    id: 'task-108',
    code: 'DEV-108',
    projectId: 'proj-dev',
    title: 'Corregir foco de teclado en modal de creación rápida',
    description:
      '### Detalle\nAsegurar trampa de foco y retorno al botón disparador al cerrar con `Escape`.',
    status: 'todo',
    priority: 'Alta',
    tag: 'Bug',
    assignee: TEAM_ASSIGNEES[0]!,
    commentsCount: 0,
    comments: [],
    sprintName: 'Backlog',
  },
];

function resolveAssignee(initials: string): TaskAssignee {
  return (
    TEAM_ASSIGNEES.find((item) => item.initials === initials) ?? TEAM_ASSIGNEES[0]!
  );
}

const hasStoredSession =
  typeof window !== 'undefined' && Boolean(localStorage.getItem('devboard_token'));

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: hasStoredSession ? [] : INITIAL_TASKS,
  nextNumber: 109,

  fetchTasks: async (projectId, query) => {
    if (!localStorage.getItem('devboard_token') || !projectId) return;
    const isDifferentProject = get().tasks.some((t) => t.projectId !== projectId);
    if (isDifferentProject) {
      set({ tasks: [] });
    }
    try {
      const qs = query ? `?q=${encodeURIComponent(query)}` : '';
      const data = await apiRequest<{ tasks: ApiTaskDto[] }>(`/projects/${projectId}/tasks${qs}`);
      set({ tasks: data.tasks.map(mapApiTask) });
    } catch {
      // Keep existing tasks on failure
    }
  },

  createTask: (payload) => {
    const number = get().nextNumber;
    const tempId = `task-${number}-${Date.now()}`;
    const newTask: TaskItem = {
      id: tempId,
      code: `DEV-${number}`,
      projectId: payload.projectId,
      title: payload.title,
      description: payload.description,
      status: payload.status,
      priority: payload.priority,
      tag: payload.tag,
      assignee: resolveAssignee(payload.assigneeInitials),
      commentsCount: 0,
      comments: [],
      sprintName: payload.sprintName ?? 'Sprint 14',
    };

    set((state) => ({
      tasks: [newTask, ...state.tasks],
      nextNumber: state.nextNumber + 1,
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest<{ task: ApiTaskDto }>(`/projects/${payload.projectId}/tasks`, {
        method: 'POST',
        body: {
          title: payload.title,
          description: payload.description,
          status: LOCAL_TO_API_STATUS[payload.status],
          priority: LOCAL_TO_API_PRIORITY[payload.priority],
          tags: [payload.tag],
          ...(payload.assigneeId !== undefined ? { assigneeId: payload.assigneeId } : {}),
          ...(payload.groupId !== undefined ? { groupId: payload.groupId } : {}),
        },
      })
        .then(({ task }) => {
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === tempId ? mapApiTask(task) : t)),
          }));
        })
        .catch(() => {
          set((state) => ({
            tasks: state.tasks.filter((t) => t.id !== tempId),
          }));
        });
    }

    return newTask;
  },

  updateTask: (taskId, payload) => {
    const prevTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: payload.title,
              description: payload.description,
              status: payload.status,
              priority: payload.priority,
              tag: payload.tag,
              assignee: resolveAssignee(payload.assigneeInitials),
            }
          : task,
      ),
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest<{ task: ApiTaskDto }>(`/tasks/${taskId}`, {
        method: 'PATCH',
        body: {
          title: payload.title,
          description: payload.description,
          status: LOCAL_TO_API_STATUS[payload.status],
          priority: LOCAL_TO_API_PRIORITY[payload.priority],
          tags: [payload.tag],
          ...(payload.assigneeId !== undefined ? { assigneeId: payload.assigneeId } : {}),
          ...(payload.groupId !== undefined ? { groupId: payload.groupId } : {}),
        },
      })
        .then(({ task }) => {
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? mapApiTask(task) : t)),
          }));
        })
        .catch(() => {
          set({ tasks: prevTasks });
        });
    }
  },

  moveTask: (taskId, targetStatus) => {
    const prevTasks = get().tasks;
    const columnCount = prevTasks.filter((t) => t.status === targetStatus).length;
    const position = (columnCount + 1) * 1000;

    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, status: targetStatus } : task,
      ),
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest(`/tasks/${taskId}/move`, {
        method: 'PATCH',
        body: {
          status: LOCAL_TO_API_STATUS[targetStatus],
          position,
        },
      }).catch(() => {
        set({ tasks: prevTasks });
      });
    }
  },

  reorderTask: (activeId, overId) => {
    const prevTasks = get().tasks;
    let movedStatus: TaskStatus | null = null;
    let nextPosition = 1000;

    set((state) => {
      const activeIndex = state.tasks.findIndex((t) => t.id === activeId);
      const overIndex = state.tasks.findIndex((t) => t.id === overId);
      if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) {
        return state;
      }

      const updated = [...state.tasks];
      const [moved] = updated.splice(activeIndex, 1);
      if (!moved) return state;
      const targetTask = state.tasks[overIndex];
      const nextTask: TaskItem = targetTask
        ? { ...moved, status: targetTask.status }
        : moved;
      movedStatus = nextTask.status;
      nextPosition = (overIndex + 1) * 1000;
      updated.splice(overIndex, 0, nextTask);
      return { tasks: updated };
    });

    if (localStorage.getItem('devboard_token') && movedStatus) {
      void apiRequest(`/tasks/${activeId}/move`, {
        method: 'PATCH',
        body: {
          status: LOCAL_TO_API_STATUS[movedStatus],
          position: nextPosition,
        },
      }).catch(() => {
        set({ tasks: prevTasks });
      });
    }
  },

  deleteTask: (taskId) => {
    const prevTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== taskId),
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest(`/tasks/${taskId}`, {
        method: 'DELETE',
      }).catch(() => {
        set({ tasks: prevTasks });
      });
    }
  },

  addComment: (taskId, content) => {
    const trimmed = content.trim();
    if (!trimmed) return;

    const newComment: TaskComment = {
      id: `comment-${Date.now()}`,
      authorInitials: 'DB',
      authorName: 'Dev Board',
      authorColor: 'indigo',
      timeAgo: 'ahora',
      content: trimmed,
    };

    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              comments: [...task.comments, newComment],
              commentsCount: task.commentsCount + 1,
            }
          : task,
      ),
    }));

    if (localStorage.getItem('devboard_token')) {
      void apiRequest(`/tasks/${taskId}/comments`, {
        method: 'POST',
        body: { content: trimmed },
      });
    }
  },
}));
