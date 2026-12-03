import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { SprintCard } from '@/components/molecules/SprintCard';
import { CreateSprintModal } from '@/components/organisms/CreateSprintModal';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectsStore } from '@/store/projects.store';
import { useSprintsStore } from '@/store/sprints.store';

export function SprintsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { activeProjectId, searchQuery } = useProjectsStore();
  const { sprints, fetchSprints, createSprint, startSprint, closeSprint } = useSprintsStore();

  useEffect(() => {
    void fetchSprints(activeProjectId);
  }, [activeProjectId, fetchSprints]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredSprints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return sprints;
    return sprints.filter((sprint) => sprint.name.toLowerCase().includes(query));
  }, [sprints, searchQuery]);

  return (
    <AppShell
      sectionTitle={t.nav.sprints}
      onCreateTaskClick={() => navigate('/board')}
    >
      <div className="flex flex-col gap-[18px]">
        <div className="flex flex-wrap items-center justify-between gap-[16px]">
          <h1 className="text-[20px] font-bold text-[#f8fafc]">{t.sprints.title}</h1>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-[6px] rounded-[8px] border border-white/[0.07] bg-[#263348] px-[14px] py-[8px] text-[12px] font-semibold text-[#f8fafc] transition-colors hover:border-[#6366f1]/60 cursor-pointer"
          >
            <Plus className="size-[13px]" aria-hidden="true" />
            {t.sprints.createButton}
          </button>
        </div>

        <div className="flex flex-col gap-[14px]">
          {filteredSprints.length === 0 ? (
            <div className="rounded-[12px] border border-white/[0.07] bg-[#1e293b]/50 px-[20px] py-[28px] text-center text-[13px] text-[#94a3b8]">
              {t.sprints.emptyState}
            </div>
          ) : (
            filteredSprints.map((sprint) => (
              <SprintCard
                key={sprint.id}
                sprint={sprint}
                onStart={startSprint}
                onClose={closeSprint}
                onViewSummary={() => navigate('/reports')}
              />
            ))
          )}
        </div>
      </div>

      <CreateSprintModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(payload) => createSprint(payload, activeProjectId)}
      />
    </AppShell>
  );
}
