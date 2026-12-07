import { useEffect, useMemo, useState } from 'react';
import { BacklogSection } from '@/components/organisms/BacklogSection';
import { TaskDetailPanel } from '@/components/organisms/TaskDetailPanel';
import { TaskModal } from '@/components/organisms/TaskModal';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectsStore } from '@/store/projects.store';
import { useTasksStore, type TaskItem } from '@/store/tasks.store';

export function BacklogPage() {
  const { t } = useTranslation();
  const { activeProjectId, searchQuery } = useProjectsStore();
  const { tasks, nextNumber, fetchTasks, createTask, deleteTask, addComment } = useTasksStore();

  useEffect(() => {
    void fetchTasks(activeProjectId);
  }, [activeProjectId, fetchTasks]);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>('task-102');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetSprint, setTargetSprint] = useState<'Sprint 14' | 'Backlog'>(
    'Sprint 14',
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return tasks;
    return tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        task.code.toLowerCase().includes(query) ||
        task.tag.toLowerCase().includes(query),
    );
  }, [tasks, searchQuery]);

  const sprintTasks = useMemo(
    () => filteredTasks.filter((task) => task.sprintName !== 'Backlog'),
    [filteredTasks],
  );

  const backlogTasks = useMemo(
    () => filteredTasks.filter((task) => task.sprintName === 'Backlog'),
    [filteredTasks],
  );

  const selectedTask: TaskItem | null = useMemo(() => {
    if (!selectedTaskId) return null;
    return tasks.find((task) => task.id === selectedTaskId) ?? null;
  }, [tasks, selectedTaskId]);

  const openModalFor = (sprint: 'Sprint 14' | 'Backlog') => {
    setTargetSprint(sprint);
    setIsModalOpen(true);
  };

  return (
    <AppShell
      sectionTitle={t.nav.backlog}
      onCreateTaskClick={() => openModalFor('Sprint 14')}
    >
      <div className="-mx-[16px] -my-[16px] flex min-h-[calc(100vh-64px)] flex-col sm:-mx-[28px] sm:-my-[24px] xl:flex-row">
        <div className="flex flex-1 flex-col gap-[16px] px-[16px] py-[16px] sm:px-[24px] sm:py-[20px]">
          <BacklogSection
            title={t.backlog.activeSprintTitle}
            statusLabel={t.backlog.activeBadge}
            statusVariant="emerald"
            tasks={sprintTasks}
            selectedTaskId={selectedTaskId}
            onSelectTask={(task) => setSelectedTaskId(task.id)}
            onAddTask={() => openModalFor('Sprint 14')}
          />

          <BacklogSection
            title={t.backlog.generalBacklogTitle}
            statusLabel={t.backlog.plannedBadge}
            statusVariant="neutral"
            tasks={backlogTasks}
            selectedTaskId={selectedTaskId}
            onSelectTask={(task) => setSelectedTaskId(task.id)}
            onAddTask={() => openModalFor('Backlog')}
          />
        </div>

        {selectedTask && (
          <TaskDetailPanel
            task={selectedTask}
            onClose={() => setSelectedTaskId(null)}
            onAddComment={addComment}
            onDelete={(taskId) => {
              deleteTask(taskId);
              setSelectedTaskId(null);
            }}
          />
        )}
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        nextCode={`DEV-${nextNumber}`}
        onSubmit={(values) => {
          const created = createTask({
            ...values,
            projectId: activeProjectId,
            sprintName: targetSprint,
          });
          setSelectedTaskId(created.id);
        }}
      />
    </AppShell>
  );
}
