import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  FolderKanban,
  LayoutGrid,
  List,
  PieChart,
  RefreshCw,
  Settings,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/atoms/Badge';
import { BrandLogo } from '@/components/atoms/BrandLogo';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';

interface SidebarProps {
  activeProjectName: string;
}

export function Sidebar({ activeProjectName }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const navItems = [
    { to: '/projects', label: t.nav.projects, icon: FolderKanban },
    { to: '/board', label: t.nav.board, icon: LayoutGrid },
    { to: '/backlog', label: t.nav.backlog, icon: List },
    { to: '/sprints', label: t.nav.sprints, icon: RefreshCw, badge: '14' },
    { to: '/reports', label: t.nav.reports, icon: PieChart },
    { to: '/settings', label: t.nav.settings, icon: Settings },
  ] as const;

  return (
    <aside
      aria-label={t.nav.ariaLabel}
      className={cn(
        'flex shrink-0 flex-col gap-[20px] border-r border-[#2a364a] bg-[#0f172a] py-[18px] transition-all duration-200',
        collapsed ? 'w-[68px] px-[10px]' : 'w-[240px] px-[16px]',
      )}
    >
      <div className="flex w-full items-center justify-between">
        {!collapsed ? (
          <BrandLogo size="sm" />
        ) : (
          <div
            className="mx-auto flex size-[26px] items-center justify-center rounded-[7px] bg-[#6366f1] text-[11px] font-bold text-white"
            aria-label={t.common.appName}
          >
            DB
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
          className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#1e293b] hover:text-[#f8fafc] cursor-pointer"
        >
          {collapsed ? (
            <ChevronsRight className="size-[16px]" aria-hidden="true" />
          ) : (
            <ChevronsLeft className="size-[16px]" aria-hidden="true" />
          )}
        </button>
      </div>

      {!collapsed && (
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="flex w-full items-center justify-between rounded-[8px] border border-[#334155] bg-[#1e293b] px-[10px] py-[8px] text-[12px] font-semibold text-[#f8fafc] transition-colors hover:border-[#6366f1]/60 cursor-pointer"
        >
          <span className="flex items-center gap-[6px] truncate">
            <Zap className="size-[13px] shrink-0 text-[#f59e0b]" aria-hidden="true" />
            <span className="truncate">{activeProjectName}</span>
          </span>
          <ChevronDown className="size-[14px] shrink-0 text-[#94a3b8]" aria-hidden="true" />
        </button>
      )}

      <nav className="flex flex-1 flex-col gap-[4px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const badge = 'badge' in item ? item.badge : undefined;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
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
                <>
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
                  {!collapsed && badge && <Badge variant="indigo">{badge}</Badge>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="flex flex-col gap-[8px] rounded-[10px] border border-white/[0.07] bg-[#1e293b]/70 p-[13px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#f8fafc]">
              {t.nav.sprintActive}
            </span>
          </div>
          <span className="text-[11px] text-[#94a3b8]">{t.nav.sprintDaysLeft}</span>
          <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#334155]/60">
            <div className="h-full w-[65%] rounded-full bg-[#6366f1]" />
          </div>
        </div>
      )}
    </aside>
  );
}
