import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Check, Trash2, UserPlus } from 'lucide-react';
import { Avatar, type AvatarColor } from '@/components/atoms/Avatar';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import type { ProjectSummary } from '@/components/molecules/ProjectCard';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import { useProjectsStore } from '@/store/projects.store';

function getMemberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
}

function mapAvatarColor(hex?: string): AvatarColor {
  switch (hex?.toUpperCase()) {
    case '#10B981':
      return 'emerald';
    case '#F59E0B':
      return 'amber';
    default:
      return 'indigo';
  }
}

const COLOR_DOTS: Record<ProjectSummary['accentColor'], string> = {
  indigo: 'bg-[#6366f1]',
  emerald: 'bg-[#10b981]',
  amber: 'bg-[#f59e0b]',
};

export function SettingsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    projects,
    activeProjectId,
    updateProject,
    deleteProject,
    addProjectMember,
    removeProjectMember,
  } = useProjectsStore();

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ?? projects[0];

  const [name, setName] = useState(activeProject?.name ?? 'DevBoard Core');
  const [prefix, setPrefix] = useState(activeProject?.key ?? 'DEV');
  const [description, setDescription] = useState(activeProject?.description ?? '');
  const [accentColor, setAccentColor] = useState<ProjectSummary['accentColor']>(
    activeProject?.accentColor ?? 'indigo',
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'DEVELOPER'>('DEVELOPER');
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState<string | null>(null);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (activeProject) {
      setName(activeProject.name);
      setPrefix(activeProject.key);
      setDescription(activeProject.description);
      setAccentColor(activeProject.accentColor);
      setConfirmingDelete(false);
      setDeleteError(null);
    }
  }, [activeProject]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeProject) return;
    setSaveError(null);
    setSaved(false);
    setSaving(true);
    try {
      await updateProject(activeProject.id, {
        name,
        key: prefix,
        description,
        accentColor,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.auth.errors.generic);
    } finally {
      setSaving(false);
    }
  };

  const handleInviteSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeProject || !inviteEmail.trim()) return;
    setMemberError(null);
    setMemberLoading(true);
    try {
      await addProjectMember(activeProject.id, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setInviteEmail('');
    } catch (err) {
      setMemberError(err instanceof Error ? err.message : t.auth.errors.generic);
    } finally {
      setMemberLoading(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!activeProject) return;
    setMemberError(null);
    try {
      await removeProjectMember(activeProject.id, userId);
    } catch (err) {
      setMemberError(err instanceof Error ? err.message : t.auth.errors.generic);
    }
  };

  const handleDeleteProject = async () => {
    if (!activeProject) return;
    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteProject(activeProject.id);
      navigate('/projects', { replace: true });
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : t.auth.errors.generic);
    } finally {
      setDeleting(false);
    }
  };

  const members = activeProject?.members ?? [];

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

          {saveError && (
            <div
              role="alert"
              className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
            >
              <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
              <span>{saveError}</span>
            </div>
          )}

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

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-start">
            <label
              htmlFor="settings-project-description"
              className="pt-[6px] text-[13px] font-medium text-[#94a3b8]"
            >
              {t.settings.descriptionLabel}
            </label>
            <textarea
              id="settings-project-description"
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (saved) setSaved(false);
              }}
              className="w-full rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] py-[8px] text-[13px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none sm:w-[320px]"
            />
          </div>

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <span className="text-[13px] font-medium text-[#94a3b8]">
              {t.settings.colorLabel}
            </span>
            <div className="flex w-full gap-[8px] sm:w-[320px]">
              {(['indigo', 'emerald', 'amber'] as const).map((color) => {
                const selected = accentColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      setAccentColor(color);
                      if (saved) setSaved(false);
                    }}
                    className={cn(
                      'flex flex-1 items-center justify-center gap-[6px] rounded-[8px] border py-[7px] text-[12px] font-medium transition-colors cursor-pointer',
                      selected
                        ? 'border-[#6366f1] bg-[#0f172a] text-[#f8fafc]'
                        : 'border-white/[0.07] bg-[#0f172a]/50 text-[#94a3b8] hover:text-[#f8fafc]',
                    )}
                  >
                    <span className={cn('size-[8px] rounded-full', COLOR_DOTS[color])} />
                    <span>{t.projects.colors[color]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-[12px] pt-[4px]">
            {saved && (
              <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-[#10b981]">
                <Check className="size-[13px]" aria-hidden="true" />
                {t.settings.savedMessage}
              </span>
            )}
            <Button type="submit" size="sm" isLoading={saving}>
              {t.settings.saveButton}
            </Button>
          </div>
        </form>

        <section
          aria-label={t.settings.membersTitle}
          className="flex flex-col gap-[14px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <h2 className="text-[15px] font-bold text-[#f8fafc]">
            {t.settings.membersTitle}
          </h2>

          {memberError && (
            <div
              role="alert"
              className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
            >
              <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
              <span>{memberError}</span>
            </div>
          )}

          <form
            onSubmit={handleInviteSubmit}
            className="flex flex-col gap-[10px] sm:flex-row sm:items-center"
          >
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder={t.settings.inviteEmailPlaceholder}
              aria-label={t.settings.inviteEmailPlaceholder}
              className="h-[36px] flex-1 rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#6366f1] focus:outline-none"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as 'ADMIN' | 'DEVELOPER')}
              aria-label={t.settings.membersTitle}
              className="h-[36px] rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[10px] text-[12px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none"
            >
              <option value="DEVELOPER">{t.settings.roles.developer}</option>
              <option value="ADMIN">{t.settings.roles.admin}</option>
            </select>
            <Button type="submit" size="sm" isLoading={memberLoading}>
              <UserPlus className="size-[13px]" aria-hidden="true" />
              {t.settings.addMemberButton}
            </Button>
          </form>

          {members.length === 0 ? (
            <p className="text-[12px] text-[#94a3b8]">{t.settings.emptyMembers}</p>
          ) : (
            <div className="flex flex-col gap-[12px]">
              {members.map((member) => {
                const roleKey = member.role === 'ADMIN' ? 'admin' : 'developer';
                const badgeVariant: BadgeVariant =
                  member.role === 'ADMIN' ? 'indigo' : 'emerald';
                const isOwner = activeProject?.ownerId === member.userId;

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-[12px]"
                  >
                    <div className="flex items-center gap-[10px]">
                      <Avatar
                        initials={getMemberInitials(member.user.name)}
                        color={mapAvatarColor(member.user.avatarColor)}
                        size="sm"
                        className="size-[26px] text-[11px]"
                      />
                      <div className="flex flex-col">
                        <span className="text-[13px] font-medium text-[#f8fafc]">
                          {member.user.name}
                        </span>
                        <span className="text-[11px] text-[#94a3b8]">
                          {member.user.email}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-[8px]">
                      {isOwner && (
                        <Badge variant="amber">{t.settings.ownerTag}</Badge>
                      )}
                      <Badge variant={badgeVariant}>
                        {t.settings.roles[roleKey]}
                      </Badge>
                      {!isOwner && (
                        <button
                          type="button"
                          onClick={() => void handleRemoveMember(member.userId)}
                          aria-label={`${t.settings.removeMemberAria} ${member.user.name}`}
                          className="rounded-[6px] p-[6px] text-[#94a3b8] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444] cursor-pointer"
                        >
                          <Trash2 className="size-[14px]" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {activeProject && (
          <section
            aria-label={t.settings.dangerTitle}
            className="flex flex-col gap-[12px] rounded-[12px] border border-[#ef4444]/30 bg-[#ef4444]/[0.06] px-[20px] py-[18px]"
          >
            <h2 className="text-[15px] font-bold text-[#fca5a5]">
              {t.settings.dangerTitle}
            </h2>
            <p className="text-[12px] text-[#cbd5e1]">
              {t.settings.dangerDescription}
            </p>

            {deleteError && (
              <div
                role="alert"
                className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
              >
                <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-[10px]">
              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-[6px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/15 px-[14px] py-[8px] text-[12px] font-semibold text-[#fca5a5] transition-colors hover:bg-[#ef4444]/25 cursor-pointer"
                >
                  <Trash2 className="size-[13px]" aria-hidden="true" />
                  {t.settings.deleteButton}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDeleteProject()}
                    className="inline-flex items-center gap-[6px] rounded-[8px] bg-[#ef4444] px-[14px] py-[8px] text-[12px] font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:opacity-60 cursor-pointer"
                  >
                    <Trash2 className="size-[13px]" aria-hidden="true" />
                    {t.settings.deleteConfirmButton}
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setConfirmingDelete(false)}
                    className="rounded-[8px] border border-white/[0.1] bg-[#0f172a] px-[12px] py-[8px] text-[12px] font-medium text-[#cbd5e1] transition-colors hover:bg-white/[0.06] cursor-pointer"
                  >
                    {t.settings.cancelDeleteButton}
                  </button>
                </>
              )}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
