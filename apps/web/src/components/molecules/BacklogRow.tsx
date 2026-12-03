import { Avatar } from '@/components/atoms/Avatar';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import type { TaskItem, TaskPriority, TaskStatus } from '@/store/tasks.store';

interface BacklogRowProps {
  task: TaskItem;
  isSelected: boolean;
  onSelect: (task: TaskItem) => void;
}

const statusDotClasses: Record<TaskStatus, string> = {
  todo: 'bg-[#64748b]',
  in_progress: 'bg-[#6366f1]',
  in_review: 'bg-[#f59e0b]',
  done: 'bg-[#10b981]',
};

const priorityVariantMap: Record<TaskPriority, BadgeVariant> = {
  Alta: 'danger',
  Media: 'amber',
  Baja: 'emerald',
};

export function BacklogRow({ task, isSelected, onSelect }: BacklogRowProps) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={() => onSelect(task)}
      className={cn(
        'flex w-full items-center justify-between gap-[12px] border-t border-white/[0.07] px-[14px] py-[10px] text-left transition-colors cursor-pointer',
        isSelected
          ? 'border-l-[3px] border-l-[#6366f1] bg-[#1e293b]'
          : 'hover:bg-[#1e293b]/50',
      )}
    >
      <div className="flex min-w-0 items-center gap-[10px]">
        <span
          className={cn('size-[8px] shrink-0 rounded-full', statusDotClasses[task.status])}
          aria-hidden="true"
        />
        <span className="shrink-0 text-[11px] font-semibold text-[#94a3b8]">
          {task.code}
        </span>
        <span
          className={cn(
            'truncate text-[13px] text-[#f8fafc]',
            isSelected ? 'font-semibold' : 'font-normal',
          )}
        >
          {task.title}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-[10px]">
        <Badge variant="neutral">{t.taskModal.tags[task.tag]}</Badge>
        <Badge variant={priorityVariantMap[task.priority]}>
          {t.taskModal.priorities[task.priority]}
        </Badge>
        <Avatar
          initials={task.assignee.initials}
          color={task.assignee.color}
          size="sm"
          title={task.assignee.label}
          className="size-[22px] text-[9px]"
        />
      </div>
    </button>
  );
}
