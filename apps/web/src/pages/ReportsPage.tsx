import { useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';

const BURNDOWN_DAYS = [
  { day: 1, heightPx: 260, points: 28, onTrack: false },
  { day: 2, heightPx: 235, points: 25, onTrack: false },
  { day: 3, heightPx: 210, points: 22, onTrack: false },
  { day: 4, heightPx: 190, points: 20, onTrack: false },
  { day: 5, heightPx: 165, points: 17, onTrack: false },
  { day: 6, heightPx: 130, points: 13, onTrack: true },
  { day: 7, heightPx: 105, points: 10, onTrack: true },
  { day: 8, heightPx: 80, points: 7, onTrack: true },
] as const;

export function ReportsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const kpis = [
    {
      label: t.reports.kpis.velocityLabel,
      value: t.reports.kpis.velocityValue,
      sub: t.reports.kpis.velocitySub,
      subClass: 'text-[#6366f1]',
    },
    {
      label: t.reports.kpis.completedLabel,
      value: t.reports.kpis.completedValue,
      sub: t.reports.kpis.completedSub,
      subClass: 'text-[#10b981]',
    },
    {
      label: t.reports.kpis.cycleTimeLabel,
      value: t.reports.kpis.cycleTimeValue,
      sub: t.reports.kpis.cycleTimeSub,
      subClass: 'text-[#f59e0b]',
    },
    {
      label: t.reports.kpis.openBugsLabel,
      value: '2',
      sub: t.reports.kpis.openBugsSub,
      subClass: 'text-[#ef4444]',
    },
  ] as const;

  return (
    <AppShell
      sectionTitle={t.nav.reports}
      onCreateTaskClick={() => navigate('/board')}
    >
      <div className="flex flex-col gap-[20px]">
        <h1 className="text-[20px] font-bold text-[#f8fafc]">{t.reports.title}</h1>

        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <article
              key={kpi.label}
              className="flex flex-col gap-[6px] rounded-[10px] border border-white/[0.07] bg-[#1e293b] px-[16px] py-[14px]"
            >
              <span className="text-[12px] font-medium text-[#94a3b8]">
                {kpi.label}
              </span>
              <span className="text-[22px] font-bold text-[#f8fafc]">
                {kpi.value}
              </span>
              <span className={cn('text-[11px] font-medium', kpi.subClass)}>
                {kpi.sub}
              </span>
            </article>
          ))}
        </div>

        <section
          aria-label={t.reports.burndownTitle}
          className="flex min-h-[380px] flex-col gap-[16px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <h2 className="text-[15px] font-bold text-[#f8fafc]">
            {t.reports.burndownTitle}
          </h2>

          <div className="flex flex-1 items-end gap-[18px] overflow-x-auto pt-[20px]">
            {BURNDOWN_DAYS.map((bar) => (
              <div
                key={bar.day}
                title={`${t.reports.dayLabel} ${bar.day}: ${bar.points} ${t.reports.pointsRemaining}`}
                className="flex min-w-[42px] flex-1 flex-col items-center gap-[8px]"
              >
                <div
                  style={{ height: `${bar.heightPx}px` }}
                  className={cn(
                    'w-[42px] rounded-[6px] transition-opacity hover:opacity-90',
                    bar.onTrack ? 'bg-[#10b981]/[0.45]' : 'bg-[#6366f1]/[0.85]',
                  )}
                />
                <span className="text-[11px] font-medium text-[#94a3b8]">
                  {t.reports.dayLabel} {bar.day}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
