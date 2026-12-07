import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Avatar, type AvatarColor } from '@/components/atoms/Avatar';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';

export interface ProjectCustomRoleSummary {
  id: string;
  name: string;
  color: string;
}

export interface ProjectGroupMemberSummary {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarColor: string;
  };
}

export interface ProjectGroupSummary {
  id: string;
  name: string;
  color: string;
  members: ProjectGroupMemberSummary[];
}

export interface ProjectMemberSummary {
  id: string;
  userId: string;
  role: 'ADMIN' | 'DEVELOPER';
  customRole?: ProjectCustomRoleSummary | null;
  user: {
    id: string;
    name: string;
    email: string;
    avatarColor: string;
  };
}

export interface ProjectSummary {
  id: string;
  key: string;
  name: string;
  description: string;
  taskCount: number;
  sprintLabel: string;
  accentColor: 'indigo' | 'emerald' | 'amber';
  ownerInitials: string;
  ownerId?: string;
  members?: ProjectMemberSummary[];
  customRoles?: ProjectCustomRoleSummary[];
  groups?: ProjectGroupSummary[];
}

export type ProjectSettingsSection = 'general' | 'team' | 'groups' | 'danger';

interface ProjectCardProps {
  project: ProjectSummary;
  isActive?: boolean;
  onSelect: (project: ProjectSummary) => void;
  onOpenSettings?: (project: ProjectSummary, section: ProjectSettingsSection) => void;
}

const badgeVariantMap: Record<ProjectSummary['accentColor'], BadgeVariant> = {
  indigo: 'indigo',
  emerald: 'emerald',
  amber: 'amber',
};

const avatarColorMap: Record<ProjectSummary['accentColor'], AvatarColor> = {
  indigo: 'indigo',
  emerald: 'emerald',
  amber: 'amber',
};

export function ProjectCard({
  project,
  isActive = false,
  onSelect,
  onOpenSettings,
}: ProjectCardProps) {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const accentVariant = badgeVariantMap[project.accentColor];
  const avatarColor = avatarColorMap[project.accentColor];

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  const settingsOptions: ReadonlyArray<{ id: ProjectSettingsSection; label: string }> = [
    { id: 'general', label: t.settings.tabs.general },
    { id: 'team', label: t.settings.tabs.team },
    { id: 'groups', label: t.settings.tabs.groups },
    { id: 'danger', label: t.settings.tabs.danger },
  ];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(project)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(project);
        }
      }}
      className={cn(
        'relative flex w-full flex-col gap-[14px] rounded-[12px] border bg-[#1e293b] p-[18px] text-left transition-colors cursor-pointer hover:border-[#6366f1]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]',
        isActive ? 'border-[#6366f1]/70' : 'border-[#334155]',
      )}
    >
      <div className="flex w-full items-center justify-between gap-[8px]">
        <Badge variant={accentVariant}>{project.key}</Badge>
        <div className="flex items-center gap-[8px]">
          <span className="text-[11px] font-medium text-[#94a3b8]">
            {project.taskCount}{' '}
            {project.taskCount === 1 ? t.projects.taskSingular : t.projects.taskPlural}
          </span>
          {onOpenSettings && (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen((prev) => !prev);
                }}
                aria-label={`${t.nav.settings} ${project.name}`}
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                title={t.nav.settings}
                className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-white/[0.08] hover:text-[#f8fafc] cursor-pointer"
              >
                <MoreHorizontal className="size-[16px]" aria-hidden="true" />
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  aria-label={`${t.nav.settings} ${project.name}`}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-full z-20 mt-[6px] w-[180px] rounded-[8px] border border-white/[0.1] bg-[#0f172a] p-[4px] shadow-xl"
                >
                  {settingsOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitem"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMenuOpen(false);
                        onOpenSettings(project, opt.id);
                      }}
                      className={cn(
                        'flex w-full items-center rounded-[6px] px-[10px] py-[7px] text-left text-[12px] font-medium transition-colors cursor-pointer',
                        opt.id === 'danger'
                          ? 'text-[#fca5a5] hover:bg-[#ef4444]/15'
                          : 'text-[#e2e8f0] hover:bg-[#1e293b]',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-[6px]">
        <h2 className="text-[16px] font-bold leading-snug text-[#f8fafc]">
          {project.name}
        </h2>
        <p className="line-clamp-1 min-h-[18px] text-[12px] leading-normal text-[#94a3b8]">
          {project.description}
        </p>
      </div>

      <div className="flex w-full items-center justify-between pt-[2px]">
        <Badge variant={accentVariant}>{project.sprintLabel}</Badge>
        <Avatar initials={project.ownerInitials} color={avatarColor} size="sm" />
      </div>
    </div>
  );
}
