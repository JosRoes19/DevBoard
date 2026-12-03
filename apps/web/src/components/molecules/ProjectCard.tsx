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

interface ProjectCardProps {
  project: ProjectSummary;
  isActive?: boolean;
  onSelect: (project: ProjectSummary) => void;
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

export function ProjectCard({ project, isActive = false, onSelect }: ProjectCardProps) {
  const { t } = useTranslation();
  const accentVariant = badgeVariantMap[project.accentColor];
  const avatarColor = avatarColorMap[project.accentColor];

  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      className={cn(
        'flex w-full flex-col gap-[14px] rounded-[12px] border bg-[#1e293b] p-[18px] text-left transition-colors cursor-pointer hover:border-[#6366f1]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]',
        isActive ? 'border-[#6366f1]/70' : 'border-[#334155]',
      )}
    >
      <div className="flex w-full items-center justify-between">
        <Badge variant={accentVariant}>{project.key}</Badge>
        <span className="text-[11px] font-medium text-[#94a3b8]">
          {project.taskCount}{' '}
          {project.taskCount === 1 ? t.projects.taskSingular : t.projects.taskPlural}
        </span>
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
    </button>
  );
}
