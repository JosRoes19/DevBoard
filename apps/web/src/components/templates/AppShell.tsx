import type { ReactNode } from 'react';
import { Sidebar } from '@/components/organisms/Sidebar';
import { Topbar } from '@/components/organisms/Topbar';
import { useProjectsStore } from '@/store/projects.store';

interface AppShellProps {
  sectionTitle: string;
  onCreateTaskClick?: () => void;
  children: ReactNode;
}

export function AppShell({
  sectionTitle,
  onCreateTaskClick,
  children,
}: AppShellProps) {
  const { projects, activeProjectId, searchQuery, setSearchQuery } =
    useProjectsStore();

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? projects[0];
  const projectName = activeProject?.name ?? 'DevBoard Core';

  return (
    <div className="flex min-h-screen w-full bg-[#0f172a] text-[#f8fafc]">
      <Sidebar activeProjectName={projectName} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          projectName={projectName}
          sectionTitle={sectionTitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCreateTaskClick={onCreateTaskClick}
        />

        <main className="flex-1 overflow-y-auto px-[28px] py-[24px]">
          {children}
        </main>
      </div>
    </div>
  );
}
