import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Avatar, type AvatarColor } from '@/components/atoms/Avatar';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { useProjectsStore } from '@/store/projects.store';

interface TeamMember {
  initials: string;
  name: string;
  color: AvatarColor;
  role: 'admin' | 'developer';
  badgeVariant: BadgeVariant;
}

const TEAM_MEMBERS: ReadonlyArray<TeamMember> = [
  {
    initials: 'DB',
    name: 'Dev Board',
    color: 'indigo',
    role: 'admin',
    badgeVariant: 'indigo',
  },
  {
    initials: 'QA',
    name: 'QA Team',
    color: 'emerald',
    role: 'developer',
    badgeVariant: 'emerald',
  },
  {
    initials: 'BE',
    name: 'Backend Team',
    color: 'amber',
    role: 'developer',
    badgeVariant: 'amber',
  },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { projects, activeProjectId, updateProject } = useProjectsStore();

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? projects[0];

  const [name, setName] = useState(activeProject?.name ?? 'DevBoard Core');
  const [prefix, setPrefix] = useState(activeProject?.key ?? 'DEV');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (activeProject) {
      setName(activeProject.name);
      setPrefix(activeProject.key);
    }
  }, [activeProject]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeProject) return;
    updateProject(activeProject.id, { name, key: prefix });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <AppShell
      sectionTitle={t.nav.settings}
      onCreateTaskClick={() => navigate('/board')}
    >
      <div className="flex flex-col gap-[20px]">
        <h1 className="text-[20px] font-bold text-[#f8fafc]">{t.settings.title}</h1>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-[14px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <h2 className="text-[15px] font-bold text-[#f8fafc]">
            {t.settings.generalTitle}
          </h2>

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <label
              htmlFor="settings-project-name"
              className="text-[13px] font-medium text-[#94a3b8]"
            >
              {t.settings.projectNameLabel}
            </label>
            <input
              id="settings-project-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (saved) setSaved(false);
              }}
              className="h-[36px] w-full rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none sm:w-[320px]"
            />
          </div>

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <label
              htmlFor="settings-project-prefix"
              className="text-[13px] font-medium text-[#94a3b8]"
            >
              {t.settings.prefixLabel}
            </label>
            <input
              id="settings-project-prefix"
              type="text"
              maxLength={5}
              value={prefix}
              onChange={(e) => {
                setPrefix(e.target.value.toUpperCase());
                if (saved) setSaved(false);
              }}
              className="h-[36px] w-full rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none sm:w-[320px]"
            />
          </div>

          <div className="flex items-center justify-end gap-[12px] pt-[4px]">
            {saved && (
              <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-[#10b981]">
                <Check className="size-[13px]" aria-hidden="true" />
                {t.settings.savedMessage}
              </span>
            )}
            <Button type="submit" size="sm">
              {t.settings.saveButton}
            </Button>
          </div>
        </form>

        <section
          aria-label={t.settings.membersTitle}
          className="flex flex-col gap-[12px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <h2 className="text-[15px] font-bold text-[#f8fafc]">
            {t.settings.membersTitle}
          </h2>

          <div className="flex flex-col gap-[12px]">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.initials}
                className="flex items-center justify-between gap-[12px]"
              >
                <div className="flex items-center gap-[10px]">
                  <Avatar
                    initials={member.initials}
                    color={member.color}
                    size="sm"
                    className="size-[26px] text-[11px]"
                  />
                  <span className="text-[13px] font-medium text-[#f8fafc]">
                    {member.name}
                  </span>
                </div>

                <Badge variant={member.badgeVariant}>
                  {t.settings.roles[member.role]}
                </Badge>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
