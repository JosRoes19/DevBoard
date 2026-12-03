import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MessageSquare } from 'lucide-react';
import { Avatar } from '@/components/atoms/Avatar';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import type { TaskItem, TaskPriority } from '@/store/tasks.store';

interface TaskCardProps {
  task: TaskItem;
  onClick?: (task: TaskItem) => void;
  isOverlay?: boolean;
}

const priorityVariantMap: Record<TaskPriority, BadgeVariant> = {
  Alta: 'danger',
  Media: 'amber',
  Baja: 'emerald',
};

export function TaskCard({ task, onClick, isOverlay = false }: TaskCardProps) {
  const { t } = useTranslation();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: 'task', task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="flex min-h-[72px] w-full items-center justify-center rounded-[8px] border border-dashed border-[#6366f1] bg-[#1e293b]/25 px-[14px] py-[12px] text-[12px] font-medium text-[#6366f1]/80"
      >
        {task.code} · {t.board.dragging}
      </div>
    );
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick?.(task)}
      className={cn(
        'group flex w-full min-w-0 flex-col gap-[8px] rounded-[8px] border px-[12px] py-[10px] transition-colors cursor-grab active:cursor-grabbing sm:gap-[10px] sm:px-[14px] sm:py-[12px]',
        isOverlay
          ? 'rotate-[1.5deg] border-[#6366f1] bg-[#1e293b] shadow-[0px_16px_32px_rgba(0,0,0,0.45)]'
          : 'border-white/[0.07] bg-[#1e293b]/[0.65] hover:border-white/[0.16] hover:bg-[#1e293b]/[0.85]',
      )}
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-[8px]">
        <div className="flex items-center gap-[6px]">
          <GripVertical
            className="size-[13px] shrink-0 text-[#64748b] transition-colors group-hover:text-[#94a3b8]"
            aria-hidden="true"
          />
          <span className="text-[11px] font-semibold text-[#94a3b8]">
            {task.code}
          </span>
        </div>

        <Badge variant={priorityVariantMap[task.priority]}>
          {t.taskModal.priorities[task.priority]}
        </Badge>
      </div>

      <h3 className="break-words text-[13px] font-medium leading-snug text-[#f8fafc]">
        {task.title}
      </h3>

      <div className="flex w-full flex-wrap items-center justify-between gap-[8px]">
        <div className="flex flex-wrap items-center gap-[6px]">
          <Badge variant="neutral">{t.taskModal.tags[task.tag]}</Badge>
          {task.group && (
            <Badge
              variant={
                task.group.color === 'emerald' ||
                task.group.color === 'amber' ||
                task.group.color === 'neutral'
                  ? task.group.color
                  : 'indigo'
              }
            >
              {task.group.name}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-[10px]">
          <span className="inline-flex items-center gap-[4px] text-[11px] font-medium text-[#94a3b8]">
            <MessageSquare className="size-[12px]" aria-hidden="true" />
            {task.commentsCount}
          </span>
          <Avatar
            initials={task.assignee.initials}
            color={task.assignee.color}
            size="sm"
            title={task.assignee.label}
            className="size-[22px] text-[9px]"
          />
        </div>
      </div>
    </article>
  );
}
