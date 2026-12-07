import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import {
  ProjectCard,
  type ProjectSettingsSection,
  type ProjectSummary,
} from '@/components/molecules/ProjectCard';
import { CreateProjectModal } from '@/components/organisms/CreateProjectModal';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectsStore } from '@/store/projects.store';

export function ProjectsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const {
    projects,
    activeProjectId,
    searchQuery,
    fetchProjects,
    selectProject,
    createProject,
  } = useProjectsStore();

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const filteredProjects = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return projects;
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(normalized) ||
        project.key.toLowerCase().includes(normalized) ||
        project.description.toLowerCase().includes(normalized),
    );
  }, [projects, searchQuery]);

  const handleSelectProject = (project: ProjectSummary) => {
    selectProject(project.id);
    navigate('/board');
  };

  const handleOpenSettings = (
    project: ProjectSummary,
    section: ProjectSettingsSection,
  ) => {
    selectProject(project.id);
    navigate(`/settings?tab=${section}`);
  };

  return (
    <AppShell
      sectionTitle={t.nav.projects}
      onCreateTaskClick={() => navigate('/board')}
    >
      <div className="flex flex-col gap-[20px]">
        <div className="flex flex-wrap items-center justify-between gap-[16px]">
          <div className="flex flex-col gap-[4px]">
            <h1 className="text-[20px] font-bold leading-tight text-[#f8fafc]">
              {t.projects.title}
            </h1>
            <p className="text-[12px] text-[#94a3b8]">{t.projects.subtitle}</p>
          </div>

          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-[14px] py-[9px] text-[12px]"
          >
            <Plus className="size-[13px]" aria-hidden="true" />
            {t.projects.newProject}
          </Button>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-[8px] rounded-[12px] border border-dashed border-[#334155] bg-[#1e293b]/40 py-[48px] text-center">
            <p className="text-[14px] font-semibold text-[#f8fafc]">
              {t.projects.emptyTitle}
            </p>
            <p className="text-[12px] text-[#94a3b8]">{t.projects.emptySubtitle}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isActive={project.id === activeProjectId}
                onSelect={handleSelectProject}
                onOpenSettings={handleOpenSettings}
              />
            ))}
          </div>
        )}
      </div>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(values) => {
          createProject(values);
        }}
      />
    </AppShell>
  );
}
