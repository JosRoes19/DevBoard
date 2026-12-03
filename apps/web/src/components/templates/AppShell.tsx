import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '@/components/organisms/Sidebar';
import { Topbar } from '@/components/organisms/Topbar';
import { useAuthStore } from '@/store/auth.store';
import { useProjectsStore } from '@/store/projects.store';
import { useSprintsStore } from '@/store/sprints.store';

interface AppShellProps {
  sectionTitle: string;
  onCreateTaskClick?: () => void;
  children: ReactNode;
}

function getInitials(name?: string): string {
  if (!name) return 'DB';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DB';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
}

export function AppShell({
  sectionTitle,
  onCreateTaskClick,
  children,
}: AppShellProps) {
  const navigate = useNavigate();
  const {
    projects,
    activeProjectId,
    searchQuery,
    setSearchQuery,
    selectProject,
    fetchProjects,
  } = useProjectsStore();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const sprints = useSprintsStore((s) => s.sprints);
  const fetchSprints = useSprintsStore((s) => s.fetchSprints);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? projects[0];
  const projectName = activeProject?.name ?? 'DevBoard Core';

  useEffect(() => {
    if (activeProject?.id) {
      void fetchSprints(activeProject.id);
    }
  }, [activeProject?.id, fetchSprints]);

  const activeSprint = sprints.find((s) => s.status === 'active');

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen w-full bg-[#0f172a] text-[#f8fafc]">
      <Sidebar
        activeProjectName={projectName}
        projects={projects}
        activeProjectId={activeProject?.id}
        onSelectProject={selectProject}
        activeSprintName={activeSprint?.name ?? null}
        activeSprintSub={activeSprint?.dateRange ?? null}
        mobileOpen={mobileNavOpen}
        onMobileClose={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          projectName={projectName}
          sectionTitle={sectionTitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCreateTaskClick={onCreateTaskClick}
          userInitials={getInitials(user?.name)}
          userName={user?.name}
          userEmail={user?.email}
          onProfileClick={() => navigate('/profile')}
          onLogoutClick={handleLogout}
          onMenuClick={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-[16px] py-[16px] sm:px-[28px] sm:py-[24px]">
          {children}
        </main>
      </div>
    </div>
  );
}
