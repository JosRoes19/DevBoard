import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import type { SprintItem, SprintStatus } from '@/store/sprints.store';

interface SprintCardProps {
  sprint: SprintItem;
  onStart: (sprintId: string) => void;
  onClose: (sprintId: string) => void;
  onViewSummary: (sprintId: string) => void;
}

const statusBadgeVariant: Record<SprintStatus, BadgeVariant> = {
  active: 'emerald',
  planned: 'indigo',
  closed: 'neutral',
};

export function SprintCard({
  sprint,
  onStart,
  onClose,
  onViewSummary,
}: SprintCardProps) {
  const { t } = useTranslation();

  const statusLabel = t.sprints.statuses[sprint.status];

  return (
    <article
      className={cn(
        'flex w-full flex-wrap items-center justify-between gap-[16px] rounded-[12px] border bg-[#1e293b] px-[18px] py-[16px]',
        sprint.status === 'active'
          ? 'border-[#10b981]/70'
          : 'border-white/[0.07]',
      )}
    >
      <div className="flex flex-col gap-[6px]">
        <div className="flex items-center gap-[10px]">
          <h2 className="text-[15px] font-bold text-[#f8fafc]">{sprint.name}</h2>
          <Badge variant={statusBadgeVariant[sprint.status]}>{statusLabel}</Badge>
        </div>

        <p className="text-[12px] text-[#94a3b8]">
          {sprint.dateRange} &nbsp;·&nbsp; {sprint.completedPoints} /{' '}
          {sprint.totalPoints} {t.sprints.pointsUnit}
        </p>
      </div>

      {sprint.status === 'active' && (
        <button
          type="button"
          onClick={() => onClose(sprint.id)}
          className="rounded-[7px] border border-[#ef4444]/50 bg-[#ef4444]/[0.18] px-[12px] py-[7px] text-[12px] font-semibold text-[#ef4444] transition-colors hover:bg-[#ef4444]/30 cursor-pointer"
        >
          {t.sprints.actions.closeSprint}
        </button>
      )}

      {sprint.status === 'planned' && (
        <button
          type="button"
          onClick={() => onStart(sprint.id)}
          className="rounded-[7px] border border-[#6366f1]/50 bg-[#6366f1]/[0.18] px-[12px] py-[7px] text-[12px] font-semibold text-[#6366f1] transition-colors hover:bg-[#6366f1]/30 cursor-pointer"
        >
          {t.sprints.actions.startSprint}
        </button>
      )}

      {sprint.status === 'closed' && (
        <button
          type="button"
          onClick={() => onViewSummary(sprint.id)}
          className="rounded-[7px] border border-[#6366f1]/50 bg-[#6366f1]/[0.18] px-[12px] py-[7px] text-[12px] font-semibold text-[#6366f1] transition-colors hover:bg-[#6366f1]/30 cursor-pointer"
        >
          {t.sprints.actions.viewSummary}
        </button>
      )}
    </article>
  );
}
