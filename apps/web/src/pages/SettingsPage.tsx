import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, Plus, Shield, Trash2, UserPlus, Users, X } from 'lucide-react';
import { Avatar, type AvatarColor } from '@/components/atoms/Avatar';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import type { ProjectSummary } from '@/components/molecules/ProjectCard';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/auth.store';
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

function mapBadgeVariant(color?: string): BadgeVariant {
  if (color === 'emerald' || color === 'amber' || color === 'neutral') {
    return color;
  }
  return 'indigo';
}

const COLOR_DOTS: Record<ProjectSummary['accentColor'], string> = {
  indigo: 'bg-[#6366f1]',
  emerald: 'bg-[#10b981]',
  amber: 'bg-[#f59e0b]',
};

type RoleOrGroupColor = 'indigo' | 'emerald' | 'amber' | 'neutral';
type SettingsTab = 'all' | 'general' | 'team' | 'groups' | 'danger';

export function SettingsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();
  const {
    projects,
    activeProjectId,
    selectProject,
    updateProject,
    deleteProject,
    addProjectMember,
    updateProjectMember,
    removeProjectMember,
    createCustomRole,
    deleteCustomRole,
    createGroup,
    deleteGroup,
    addGroupMember,
    removeGroupMember,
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

  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleColor, setNewRoleColor] = useState<RoleOrGroupColor>('indigo');
  const [roleLoading, setRoleLoading] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);

  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupColor, setNewGroupColor] = useState<RoleOrGroupColor>('emerald');
  const [groupLoading, setGroupLoading] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);
  const [groupSelectedUser, setGroupSelectedUser] = useState<Record<string, string>>({});

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const tabParam = searchParams.get('tab');
  const resolvedTab: SettingsTab =
    tabParam === 'general' ||
    tabParam === 'team' ||
    tabParam === 'groups' ||
    tabParam === 'danger'
      ? tabParam
      : 'all';
  const [activeTab, setActiveTab] = useState<SettingsTab>(resolvedTab);

  useEffect(() => {
    setActiveTab(resolvedTab);
  }, [resolvedTab]);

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

  const handleMemberCustomRoleChange = async (userId: string, customRoleId: string) => {
    if (!activeProject) return;
    setMemberError(null);
    try {
      await updateProjectMember(activeProject.id, userId, {
        customRoleId: customRoleId || null,
      });
    } catch (err) {
      setMemberError(err instanceof Error ? err.message : t.auth.errors.generic);
    }
  };

  const handleCreateRole = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeProject || !newRoleName.trim()) return;
    setRoleError(null);
    setRoleLoading(true);
    try {
      await createCustomRole(activeProject.id, {
        name: newRoleName.trim(),
        color: newRoleColor,
      });
      setNewRoleName('');
    } catch (err) {
      setRoleError(err instanceof Error ? err.message : t.auth.errors.generic);
    } finally {
      setRoleLoading(false);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    if (!activeProject) return;
    setRoleError(null);
    try {
      await deleteCustomRole(activeProject.id, roleId);
    } catch (err) {
      setRoleError(err instanceof Error ? err.message : t.auth.errors.generic);
    }
  };

  const handleCreateGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeProject || !newGroupName.trim()) return;
    setGroupError(null);
    setGroupLoading(true);
    try {
      await createGroup(activeProject.id, {
        name: newGroupName.trim(),
        color: newGroupColor,
      });
      setNewGroupName('');
    } catch (err) {
      setGroupError(err instanceof Error ? err.message : t.auth.errors.generic);
    } finally {
      setGroupLoading(false);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!activeProject) return;
    setGroupError(null);
    try {
      await deleteGroup(activeProject.id, groupId);
    } catch (err) {
      setGroupError(err instanceof Error ? err.message : t.auth.errors.generic);
    }
  };

  const handleAddMemberToGroup = async (groupId: string) => {
    if (!activeProject) return;
    const userId = groupSelectedUser[groupId];
    if (!userId) return;
    setGroupError(null);
    try {
      await addGroupMember(activeProject.id, groupId, userId);
      setGroupSelectedUser((prev) => ({ ...prev, [groupId]: '' }));
    } catch (err) {
      setGroupError(err instanceof Error ? err.message : t.auth.errors.generic);
    }
  };

  const handleRemoveMemberFromGroup = async (groupId: string, userId: string) => {
    if (!activeProject) return;
    setGroupError(null);
    try {
      await removeGroupMember(activeProject.id, groupId, userId);
    } catch (err) {
      setGroupError(err instanceof Error ? err.message : t.auth.errors.generic);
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
  const customRoles = activeProject?.customRoles ?? [];
  const groups = activeProject?.groups ?? [];

  const currentUser = useAuthStore((s) => s.user);
  const currentMembership = members.find((m) => m.userId === currentUser?.id);
  const isOwner = Boolean(
    !currentUser || (activeProject && activeProject.ownerId === currentUser.id),
  );
  const isAdmin = isOwner || currentMembership?.role === 'ADMIN';

  const showGeneral = activeTab === 'all' || activeTab === 'general';
  const showTeam = activeTab === 'all' || activeTab === 'team';
  const showGroups = activeTab === 'all' || activeTab === 'groups';
  const showDanger =
    (activeTab === 'all' || activeTab === 'danger') && Boolean(activeProject && isOwner);

  const tabItems: Array<{ id: SettingsTab; label: string; count?: number }> = [
    { id: 'all', label: t.settings.tabs.all },
    { id: 'general', label: t.settings.tabs.general },
    { id: 'team', label: t.settings.tabs.team, count: members.length },
    { id: 'groups', label: t.settings.tabs.groups, count: groups.length },
    ...(activeProject && isOwner
      ? [{ id: 'danger' as const, label: t.settings.tabs.danger }]
      : []),
  ];

  return (
    <AppShell
      sectionTitle={t.nav.settings}
      onCreateTaskClick={() => navigate('/board')}
    >
      <div className="flex flex-col gap-[20px]">
        <div className="flex flex-col justify-between gap-[14px] sm:flex-row sm:items-center">
          <div className="flex flex-col gap-[4px]">
            <div className="flex items-center gap-[10px]">
              <h1 className="text-[20px] font-bold text-[#f8fafc]">{t.settings.title}</h1>
              {activeProject && (
                <Badge variant={activeProject.accentColor}>{activeProject.key}</Badge>
              )}
            </div>
            <p className="text-[12px] text-[#94a3b8]">{t.settings.subtitle}</p>
          </div>

          {projects.length > 1 && (
            <label className="flex items-center gap-[8px] rounded-[8px] border border-white/[0.08] bg-[#1e293b] px-[10px] py-[6px] text-[12px] text-[#94a3b8]">
              <span>{t.settings.switchProjectLabel}:</span>
              <select
                aria-label={t.settings.switchProjectLabel}
                value={activeProject?.id ?? ''}
                onChange={(e) => selectProject(e.target.value)}
                className="bg-transparent font-semibold text-[#f8fafc] focus:outline-none cursor-pointer"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#1e293b] text-[#f8fafc]">
                    {p.name} ({p.key})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div
          role="tablist"
          aria-label={t.settings.title}
          className="flex flex-wrap items-center gap-[6px] border-b border-white/[0.06] pb-[12px]"
        >
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchParams(tab.id === 'all' ? {} : { tab: tab.id }, {
                    replace: true,
                  });
                }}
                className={cn(
                  'inline-flex items-center gap-[6px] rounded-[8px] px-[12px] py-[6px] text-[12px] font-semibold transition-colors cursor-pointer',
                  isActive
                    ? tab.id === 'danger'
                      ? 'border border-[#ef4444]/40 bg-[#ef4444]/15 text-[#fca5a5]'
                      : 'border border-[#6366f1]/40 bg-[#6366f1]/15 text-[#f8fafc]'
                    : 'border border-white/[0.06] bg-[#1e293b]/70 text-[#94a3b8] hover:text-[#f8fafc]',
                )}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="rounded-[4px] bg-white/[0.06] px-[5px] py-[1px] text-[10px] text-[#cbd5e1]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!isAdmin && (
          <div className="flex items-center gap-[8px] rounded-[8px] border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-[12px] py-[10px] text-[12px] text-[#fcd34d]">
            <AlertCircle className="size-[15px] shrink-0 text-[#f59e0b]" aria-hidden="true" />
            <span>{t.settings.readOnlyNotice}</span>
          </div>
        )}

        <div
          className={cn(
            'grid gap-[20px]',
            activeTab === 'all' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1 max-w-[820px]',
          )}
        >
        {showGeneral && (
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
              disabled={!isAdmin}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (saved) setSaved(false);
              }}
              className="h-[36px] w-full rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none disabled:opacity-60 sm:w-[320px]"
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
              disabled={!isAdmin}
              maxLength={5}
              value={prefix}
              onChange={(e) => {
                setPrefix(e.target.value.toUpperCase());
                if (saved) setSaved(false);
              }}
              className="h-[36px] w-full rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none disabled:opacity-60 sm:w-[320px]"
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
              disabled={!isAdmin}
              maxLength={500}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (saved) setSaved(false);
              }}
              className="w-full rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] py-[8px] text-[13px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none disabled:opacity-60 sm:w-[320px]"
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
                    disabled={!isAdmin}
                    onClick={() => {
                      setAccentColor(color);
                      if (saved) setSaved(false);
                    }}
                    className={cn(
                      'flex flex-1 items-center justify-center gap-[6px] rounded-[8px] border py-[7px] text-[12px] font-medium transition-colors disabled:opacity-60',
                      isAdmin ? 'cursor-pointer' : 'cursor-default',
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

          {isAdmin && (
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
          )}
        </form>
        )}

        {showTeam && (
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

          {isAdmin && (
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
          )}

          {members.length === 0 ? (
            <p className="text-[12px] text-[#94a3b8]">{t.settings.emptyMembers}</p>
          ) : (
            <div className="flex flex-col gap-[12px]">
              {members.map((member) => {
                const roleKey = member.role === 'ADMIN' ? 'admin' : 'developer';
                const badgeVariant: BadgeVariant =
                  member.role === 'ADMIN' ? 'indigo' : 'emerald';
                const isMemberOwner = activeProject?.ownerId === member.userId;

                return (
                  <div
                    key={member.id}
                    className="flex flex-col justify-between gap-[10px] border-b border-white/[0.05] pb-[10px] last:border-b-0 last:pb-0 sm:flex-row sm:items-center"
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

                    <div className="flex flex-wrap items-center gap-[8px]">
                      {isMemberOwner && (
                        <Badge variant="amber">{t.settings.ownerTag}</Badge>
                      )}
                      <Badge variant={badgeVariant}>
                        {t.settings.roles[roleKey]}
                      </Badge>
                      {isAdmin && customRoles.length > 0 ? (
                        <select
                          value={member.customRole?.id ?? ''}
                          onChange={(e) =>
                            void handleMemberCustomRoleChange(
                              member.userId,
                              e.target.value,
                            )
                          }
                          aria-label={`${t.settings.customRolesTitle} ${member.user.name}`}
                          className="h-[28px] rounded-[6px] border border-white/[0.08] bg-[#0f172a] px-[8px] text-[11px] font-medium text-[#e2e8f0] focus:border-[#6366f1] focus:outline-none"
                        >
                          <option value="">{t.settings.noRoleOption}</option>
                          {customRoles.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        member.customRole && (
                          <Badge variant={mapBadgeVariant(member.customRole.color)}>
                            {member.customRole.name}
                          </Badge>
                        )
                      )}
                      {isAdmin && !isMemberOwner && (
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
        )}

        {showTeam && (
        <section
          aria-label={t.settings.customRolesTitle}
          className="flex flex-col gap-[14px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <div className="flex items-center gap-[8px]">
            <Shield className="size-[15px] text-[#6366f1]" aria-hidden="true" />
            <h2 className="text-[15px] font-bold text-[#f8fafc]">
              {t.settings.customRolesTitle}
            </h2>
          </div>

          {roleError && (
            <div
              role="alert"
              className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
            >
              <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
              <span>{roleError}</span>
            </div>
          )}

          {isAdmin && (
            <form
              onSubmit={handleCreateRole}
              className="flex flex-col gap-[10px] sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                placeholder={t.settings.customRolePlaceholder}
                aria-label={t.settings.customRolePlaceholder}
                maxLength={40}
                className="h-[36px] flex-1 rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#6366f1] focus:outline-none"
              />
              <select
                value={newRoleColor}
                onChange={(e) => setNewRoleColor(e.target.value as RoleOrGroupColor)}
                aria-label={t.settings.colorLabel}
                className="h-[36px] rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[10px] text-[12px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none"
              >
                <option value="indigo">{t.projects.colors.indigo}</option>
                <option value="emerald">{t.projects.colors.emerald}</option>
                <option value="amber">{t.projects.colors.amber}</option>
                <option value="neutral">Neutral</option>
              </select>
              <Button type="submit" size="sm" isLoading={roleLoading}>
                <Plus className="size-[13px]" aria-hidden="true" />
                {t.settings.addRoleButton}
              </Button>
            </form>
          )}

          {customRoles.length === 0 ? (
            <p className="text-[12px] text-[#94a3b8]">{t.settings.noCustomRoles}</p>
          ) : (
            <div className="flex flex-wrap gap-[8px]">
              {customRoles.map((role) => (
                <div
                  key={role.id}
                  className="inline-flex items-center gap-[6px] rounded-[8px] border border-white/[0.08] bg-[#0f172a]/70 px-[10px] py-[5px]"
                >
                  <Badge variant={mapBadgeVariant(role.color)}>{role.name}</Badge>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteRole(role.id)}
                      aria-label={`${t.settings.removeMemberAria} ${role.name}`}
                      className="rounded-[4px] p-[2px] text-[#94a3b8] transition-colors hover:text-[#ef4444] cursor-pointer"
                    >
                      <X className="size-[12px]" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
        )}

        {showGroups && (
        <section
          aria-label={t.settings.groupsTitle}
          className="flex flex-col gap-[14px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <div className="flex items-center gap-[8px]">
            <Users className="size-[15px] text-[#10b981]" aria-hidden="true" />
            <h2 className="text-[15px] font-bold text-[#f8fafc]">
              {t.settings.groupsTitle}
            </h2>
          </div>

          {groupError && (
            <div
              role="alert"
              className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
            >
              <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
              <span>{groupError}</span>
            </div>
          )}

          {isAdmin && (
            <form
              onSubmit={handleCreateGroup}
              className="flex flex-col gap-[10px] sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder={t.settings.groupPlaceholder}
                aria-label={t.settings.groupPlaceholder}
                maxLength={40}
                className="h-[36px] flex-1 rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#6366f1] focus:outline-none"
              />
              <select
                value={newGroupColor}
                onChange={(e) => setNewGroupColor(e.target.value as RoleOrGroupColor)}
                aria-label={t.settings.colorLabel}
                className="h-[36px] rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[10px] text-[12px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none"
              >
                <option value="indigo">{t.projects.colors.indigo}</option>
                <option value="emerald">{t.projects.colors.emerald}</option>
                <option value="amber">{t.projects.colors.amber}</option>
                <option value="neutral">Neutral</option>
              </select>
              <Button type="submit" size="sm" isLoading={groupLoading}>
                <Plus className="size-[13px]" aria-hidden="true" />
                {t.settings.addGroupButton}
              </Button>
            </form>
          )}

          {groups.length === 0 ? (
            <p className="text-[12px] text-[#94a3b8]">{t.settings.noGroups}</p>
          ) : (
            <div className="grid grid-cols-1 gap-[12px] md:grid-cols-2">
              {groups.map((group) => {
                const availableMembers = members.filter(
                  (m) => !group.members.some((gm) => gm.userId === m.userId),
                );
                return (
                  <div
                    key={group.id}
                    className="flex flex-col gap-[10px] rounded-[10px] border border-white/[0.07] bg-[#0f172a]/60 p-[14px]"
                  >
                    <div className="flex items-center justify-between gap-[8px]">
                      <Badge variant={mapBadgeVariant(group.color)}>{group.name}</Badge>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteGroup(group.id)}
                          aria-label={`${t.settings.removeMemberAria} ${group.name}`}
                          className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444] cursor-pointer"
                        >
                          <Trash2 className="size-[13px]" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {group.members.length === 0 ? (
                      <p className="text-[11px] text-[#64748b]">
                        {t.settings.noGroupMembers}
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-[6px]">
                        {group.members.map((gm) => (
                          <span
                            key={gm.id}
                            className="inline-flex items-center gap-[6px] rounded-[6px] border border-white/[0.07] bg-[#1e293b] px-[8px] py-[4px] text-[11px] font-medium text-[#e2e8f0]"
                          >
                            <span>{gm.user.name}</span>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleRemoveMemberFromGroup(group.id, gm.userId)
                                }
                                aria-label={`${t.settings.removeMemberAria} ${gm.user.name}`}
                                className="text-[#94a3b8] hover:text-[#ef4444] cursor-pointer"
                              >
                                <X className="size-[11px]" aria-hidden="true" />
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    )}

                    {isAdmin && availableMembers.length > 0 && (
                      <div className="flex items-center gap-[6px] pt-[2px]">
                        <select
                          value={groupSelectedUser[group.id] ?? ''}
                          onChange={(e) =>
                            setGroupSelectedUser((prev) => ({
                              ...prev,
                              [group.id]: e.target.value,
                            }))
                          }
                          aria-label={t.settings.addMemberToGroupPlaceholder}
                          className="h-[30px] flex-1 rounded-[6px] border border-white/[0.07] bg-[#1e293b] px-[8px] text-[11px] font-medium text-[#e2e8f0] focus:border-[#6366f1] focus:outline-none"
                        >
                          <option value="">{t.settings.addMemberToGroupPlaceholder}</option>
                          {availableMembers.map((m) => (
                            <option key={m.userId} value={m.userId}>
                              {m.user.name}
                            </option>
                          ))}
                        </select>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => void handleAddMemberToGroup(group.id)}
                        >
                          {t.settings.addToGroupButton}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
        )}

        {showDanger && (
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
      </div>
    </AppShell>
  );
}
