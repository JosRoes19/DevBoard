import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Badge } from '@/components/atoms/Badge';
import { TaskCard } from '@/components/molecules/TaskCard';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import type { TaskItem, TaskStatus } from '@/store/tasks.store';

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  dotColorClass: string;
  tasks: TaskItem[];
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: TaskItem) => void;
}

export function KanbanColumn({
  status,
  title,
  dotColorClass,
  tasks,
  onAddTask,
  onEditTask,
}: KanbanColumnProps) {
  const { t } = useTranslation();

  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { type: 'column', status },
  });

  return (
    <section
      ref={setNodeRef}
      aria-label={title}
      className={cn(
        'flex min-h-[180px] flex-col gap-[10px] rounded-[10px] border p-[10px] transition-colors sm:gap-[12px] sm:p-[12px] lg:min-h-[520px]',
        isOver
          ? 'border-[#6366f1]/60 bg-[#1e293b]/35'
          : 'border-transparent bg-[#1e293b]/[0.18]',
      )}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-[8px]">
          <span
            className={cn('size-[8px] rounded-full', dotColorClass)}
            aria-hidden="true"
          />
          <h2 className="text-[13px] font-semibold text-[#f8fafc]">{title}</h2>
          <Badge variant="neutral">{tasks.length}</Badge>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(status)}
          aria-label={`${t.board.addTaskInColumnAria} ${title}`}
          className="flex size-[24px] items-center justify-center rounded-[6px] border border-white/[0.07] bg-[#1e293b] text-[#94a3b8] transition-colors hover:border-white/[0.16] hover:text-[#f8fafc] cursor-pointer"
        >
          <Plus className="size-[13px]" aria-hidden="true" />
        </button>
      </div>

      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-1 flex-col gap-[10px]">
          {tasks.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-[8px] border border-dashed border-white/[0.07] p-[20px] text-center text-[12px] text-[#64748b]">
              {t.board.emptyColumn} {title}
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard key={task.id} task={task} onClick={onEditTask} />
            ))
          )}
        </div>
      </SortableContext>
    </section>
  );
}
