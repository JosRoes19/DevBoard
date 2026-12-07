import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Badge } from '@/components/atoms/Badge';
import { TaskCard } from '@/components/molecules/TaskCard';
import { KanbanColumn } from '@/components/organisms/KanbanColumn';
import { TaskModal } from '@/components/organisms/TaskModal';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/auth.store';
import { useProjectsStore } from '@/store/projects.store';
import {
  useTasksStore,
  type TaskItem,
  type TaskStatus,
} from '@/store/tasks.store';

type BoardFilter = 'all' | 'mine' | 'high' | 'bug';

export function BoardPage() {
  const { t } = useTranslation();
  const currentUser = useAuthStore((s) => s.user);
  const { activeProjectId, searchQuery } = useProjectsStore();
  const {
    tasks,
    nextNumber,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderTask,
  } = useTasksStore();

  useEffect(() => {
    void fetchTasks(activeProjectId);
  }, [activeProjectId, fetchTasks]);

  const [filter, setFilter] = useState<BoardFilter>('all');
  const [activeTask, setActiveTask] = useState<TaskItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDefaultStatus, setModalDefaultStatus] =
    useState<TaskStatus>('todo');
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const filterOptions: ReadonlyArray<{ value: BoardFilter; label: string }> = [
    { value: 'all', label: t.board.filters.all },
    { value: 'mine', label: t.board.filters.mine },
    { value: 'high', label: t.board.filters.high },
    { value: 'bug', label: t.board.filters.bug },
  ];

  const columns: ReadonlyArray<{
    status: TaskStatus;
    title: string;
    dotColorClass: string;
  }> = [
    { status: 'todo', title: t.board.columns.todo, dotColorClass: 'bg-[#94a3b8]' },
    {
      status: 'in_progress',
      title: t.board.columns.in_progress,
      dotColorClass: 'bg-[#6366f1]',
    },
    {
      status: 'in_review',
      title: t.board.columns.in_review,
      dotColorClass: 'bg-[#f59e0b]',
    },
    { status: 'done', title: t.board.columns.done, dotColorClass: 'bg-[#10b981]' },
  ];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'mine') {
        if (currentUser) {
          if (task.assigneeId !== currentUser.id) return false;
        } else if (task.assignee.initials !== 'DB') {
          return false;
        }
      }
      if (filter === 'high' && task.priority !== 'Alta') return false;
      if (filter === 'bug' && task.tag !== 'Bug') return false;
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !task.code.toLowerCase().includes(query) &&
        !task.tag.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, searchQuery, currentUser]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, TaskItem[]> = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };
    for (const task of filteredTasks) {
      grouped[task.status].push(task);
    }
    return grouped;
  }, [filteredTasks]);

  const handleOpenCreateModal = (status: TaskStatus = 'todo') => {
    setEditingTask(null);
    setModalDefaultStatus(status);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: TaskItem) => {
    setEditingTask(task);
    setModalDefaultStatus(task.status);
    setIsModalOpen(true);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((item) => item.id === String(event.active.id));
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const activeItem = tasks.find((item) => item.id === activeId);
    if (!activeItem) return;

    const overColumn = columns.find((col) => col.status === overId);
    if (overColumn && activeItem.status !== overColumn.status) {
      moveTask(activeId, overColumn.status);
      return;
    }

    const overItem = tasks.find((item) => item.id === overId);
    if (overItem && activeItem.status !== overItem.status) {
      moveTask(activeId, overItem.status);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const overColumn = columns.find((col) => col.status === overId);
    if (overColumn) {
      moveTask(activeId, overColumn.status);
      return;
    }

    reorderTask(activeId, overId);
  };

  return (
    <AppShell
      sectionTitle={t.nav.board}
      onCreateTaskClick={() => handleOpenCreateModal('todo')}
    >
      <div className="flex flex-col gap-[20px]">
        <div className="flex flex-wrap items-center justify-between gap-[16px]">
          <div className="flex items-center gap-[10px]">
            <h1 className="text-[18px] font-bold text-[#f8fafc]">{t.board.title}</h1>
            <Badge variant="emerald">{t.board.statusBadge}</Badge>
          </div>

          <div
            role="group"
            aria-label={t.board.filtersAria}
            className="flex flex-wrap items-center gap-[8px]"
          >
            {filterOptions.map((option) => {
              const isActive = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    'rounded-[6px] border px-[10px] py-[5px] text-[11px] font-medium transition-colors cursor-pointer',
                    isActive
                      ? 'border-[#6366f1] bg-[#263348] text-[#f8fafc]'
                      : 'border-white/[0.07] bg-[#1e293b] text-[#94a3b8] hover:text-[#f8fafc]',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 gap-[14px] md:grid-cols-2 xl:grid-cols-4">
            {columns.map((column) => (
              <KanbanColumn
                key={column.status}
                status={column.status}
                title={column.title}
                dotColorClass={column.dotColorClass}
                tasks={tasksByStatus[column.status]}
                onAddTask={handleOpenCreateModal}
                onEditTask={handleOpenEditModal}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialTask={editingTask}
        defaultStatus={modalDefaultStatus}
        nextCode={`DEV-${nextNumber}`}
        onDelete={deleteTask}
        onSubmit={(values) => {
          if (editingTask) {
            updateTask(editingTask.id, values);
          } else {
            createTask({
              ...values,
              projectId: activeProjectId,
            });
          }
        }}
      />
    </AppShell>
  );
}
