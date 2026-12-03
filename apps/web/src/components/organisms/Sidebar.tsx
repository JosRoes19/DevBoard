import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  FolderKanban,
  LayoutGrid,
  List,
  PieChart,
  RefreshCw,
  Settings,
  X,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '@/components/atoms/BrandLogo';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';

export interface SidebarProjectOption {
  id: string;
  name: string;
  key: string;
}

interface SidebarProps {
  activeProjectName: string;
  projects?: ReadonlyArray<SidebarProjectOption>;
  activeProjectId?: string;
  onSelectProject?: (projectId: string) => void;
  activeSprintName?: string | null;
  activeSprintSub?: string | null;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({
  activeProjectName,
  projects = [],
  activeProjectId,
  onSelectProject,
  activeSprintName,
  activeSprintSub,
  mobileOpen = false,
  onMobileClose,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const projectMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (!projectMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        projectMenuRef.current &&
        !projectMenuRef.current.contains(event.target as Node)
      ) {
        setProjectMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProjectMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [projectMenuOpen]);

  const navItems = [
    { to: '/projects', label: t.nav.projects, icon: FolderKanban },
    { to: '/board', label: t.nav.board, icon: LayoutGrid },
    { to: '/backlog', label: t.nav.backlog, icon: List },
    { to: '/sprints', label: t.nav.sprints, icon: RefreshCw },
    { to: '/reports', label: t.nav.reports, icon: PieChart },
    { to: '/settings', label: t.nav.settings, icon: Settings },
  ] as const;

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}
      <aside
        aria-label={t.nav.ariaLabel}
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex shrink-0 flex-col gap-[20px] border-r border-[#2a364a] bg-[#0f172a] py-[18px] transition-all duration-200 md:static md:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          collapsed && !mobileOpen ? 'w-[68px] px-[10px]' : 'w-[240px] px-[16px]',
        )}
      >
        <div className="flex w-full items-center justify-between">
          {!collapsed || mobileOpen ? (
            <BrandLogo size="sm" />
          ) : (
            <div
              className="mx-auto flex size-[26px] items-center justify-center rounded-[7px] bg-[#6366f1] text-[11px] font-bold text-white"
              aria-label={t.common.appName}
            >
              DB
            </div>
          )}
          <div className="flex items-center gap-[4px]">
            {mobileOpen && (
              <button
                type="button"
                onClick={onMobileClose}
                aria-label={t.common.cancel}
                className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#1e293b] hover:text-[#f8fafc] md:hidden cursor-pointer"
              >
                <X className="size-[16px]" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
              className="hidden rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#1e293b] hover:text-[#f8fafc] md:inline-flex cursor-pointer"
            >
              {collapsed ? (
                <ChevronsRight className="size-[16px]" aria-hidden="true" />
              ) : (
                <ChevronsLeft className="size-[16px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

      {!collapsed && (
        <div ref={projectMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setProjectMenuOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={projectMenuOpen}
            aria-label={t.nav.switchProjectAria}
            className="flex w-full items-center justify-between rounded-[8px] border border-[#334155] bg-[#1e293b] px-[10px] py-[8px] text-[12px] font-semibold text-[#f8fafc] transition-colors hover:border-[#6366f1]/60 cursor-pointer"
          >
            <span className="flex items-center gap-[6px] truncate">
              <Zap className="size-[13px] shrink-0 text-[#f59e0b]" aria-hidden="true" />
              <span className="truncate">{activeProjectName}</span>
            </span>
            <ChevronDown
              className={cn(
                'size-[14px] shrink-0 text-[#94a3b8] transition-transform duration-150',
                projectMenuOpen && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>

          {projectMenuOpen && (
            <div
              role="listbox"
              aria-label={t.nav.switchProjectAria}
              className="absolute left-0 right-0 top-[42px] z-50 flex flex-col rounded-[10px] border border-[#334155] bg-[#1e293b] py-[6px] shadow-xl"
            >
              {projects.length === 0 ? (
                <span className="px-[12px] py-[8px] text-[12px] text-[#94a3b8]">
                  {t.nav.noProjects}
                </span>
              ) : (
                <div className="max-h-[220px] overflow-y-auto">
                  {projects.map((project) => {
                    const isSelected = project.id === activeProjectId;
                    return (
                      <button
                        key={project.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onSelectProject?.(project.id);
                          setProjectMenuOpen(false);
                          onMobileClose?.();
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-[8px] px-[12px] py-[8px] text-left text-[12px] transition-colors hover:bg-white/[0.06] cursor-pointer',
                          isSelected
                            ? 'font-semibold text-[#f8fafc]'
                            : 'font-medium text-[#cbd5e1]',
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-[8px]">
                          <span className="shrink-0 rounded-[4px] bg-[#0f172a] px-[5px] py-[2px] font-mono text-[10px] font-semibold text-[#94a3b8]">
                            {project.key}
                          </span>
                          <span className="truncate">{project.name}</span>
                        </span>
                        {isSelected && (
                          <Check
                            className="size-[13px] shrink-0 text-[#6366f1]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-[4px] border-t border-white/[0.07] pt-[4px]">
                <button
                  type="button"
                  onClick={() => {
                    setProjectMenuOpen(false);
                    onMobileClose?.();
                    navigate('/projects');
                  }}
                  className="flex w-full items-center gap-[8px] px-[12px] py-[7px] text-left text-[12px] font-medium text-[#818cf8] transition-colors hover:bg-white/[0.06] cursor-pointer"
                >
                  <FolderKanban className="size-[13px] shrink-0" aria-hidden="true" />
                  <span>{t.nav.viewAllProjects}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <nav className="flex flex-1 flex-col gap-[4px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onMobileClose?.()}
              title={collapsed && !mobileOpen ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-[7px] px-[10px] py-[8px] text-[13px] transition-colors',
                  isActive
                    ? 'bg-[#1e293b] font-semibold text-[#f8fafc]'
                    : 'font-medium text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-[#f8fafc]',
                  collapsed && 'justify-center px-0',
                )
              }
            >
              {({ isActive }) => (
                <span className="flex items-center gap-[10px]">
                  <Icon
                    className={cn(
                      'size-[15px] shrink-0',
                      isActive ? 'text-[#6366f1]' : 'text-[#94a3b8]',
                    )}
                    aria-hidden="true"
                  />
                  {!collapsed && <span>{item.label}</span>}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {(!collapsed || mobileOpen) && (
        <div className="flex flex-col gap-[8px] rounded-[10px] border border-white/[0.07] bg-[#1e293b]/70 p-[13px]">
          <div className="flex items-center justify-between">
            <span className="truncate text-[11px] font-semibold text-[#f8fafc]">
              {activeSprintName || t.nav.noActiveSprint}
            </span>
          </div>
          {activeSprintName ? (
            <>
              <span className="text-[11px] text-[#94a3b8]">
                {activeSprintSub || t.nav.sprintDaysLeft}
              </span>
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#334155]/60">
                <div className="h-full w-[65%] rounded-full bg-[#6366f1]" />
              </div>
            </>
          ) : (
            <span className="text-[11px] text-[#64748b]">—</span>
          )}
        </div>
      )}
    </aside>
    </>
  );
}
