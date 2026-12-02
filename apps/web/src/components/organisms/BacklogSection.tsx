import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { BacklogRow } from '@/components/molecules/BacklogRow';
import { useTranslation } from '@/hooks/useTranslation';
import type { TaskItem } from '@/store/tasks.store';

interface BacklogSectionProps {
  title: string;
  statusLabel: string;
  statusVariant: BadgeVariant;
  tasks: TaskItem[];
  selectedTaskId: string | null;
  onSelectTask: (task: TaskItem) => void;
  onAddTask: () => void;
}

export function BacklogSection({
  title,
  statusLabel,
  statusVariant,
  tasks,
  selectedTaskId,
  onSelectTask,
  onAddTask,
}: BacklogSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const { t } = useTranslation();

  return (
    <section
      aria-label={title}
      className="flex w-full flex-col overflow-hidden rounded-[10px] border border-white/[0.07] bg-[#1e293b]/[0.35]"
    >
      <div className="flex w-full items-center justify-between bg-[#1e293b]/70 px-[14px] py-[10px]">
        <div className="flex items-center gap-[8px]">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="flex items-center gap-[6px] text-[13px] font-semibold text-[#f8fafc] cursor-pointer"
          >
            {isOpen ? (
              <ChevronDown className="size-[14px] text-[#94a3b8]" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-[14px] text-[#94a3b8]" aria-hidden="true" />
            )}
            <span>{title}</span>
          </button>

          <Badge variant="neutral">
            {tasks.length}{' '}
            {tasks.length === 1 ? t.projects.taskSingular : t.projects.taskPlural}
          </Badge>
          <Badge variant={statusVariant}>{statusLabel}</Badge>
        </div>

        <button
          type="button"
          onClick={onAddTask}
          className="text-[11px] font-semibold text-[#6366f1] transition-colors hover:text-[#818cf8] cursor-pointer"
        >
          {t.backlog.addButton}
        </button>
      </div>

      {isOpen && (
        <div className="flex flex-col">
          {tasks.length === 0 ? (
            <p className="border-t border-white/[0.07] px-[14px] py-[16px] text-[12px] text-[#64748b]">
              {t.backlog.emptySection}
            </p>
          ) : (
            tasks.map((task) => (
              <BacklogRow
                key={task.id}
                task={task}
                isSelected={task.id === selectedTaskId}
                onSelect={onSelectTask}
              />
            ))
          )}
        </div>
      )}
    </section>
  );
}
