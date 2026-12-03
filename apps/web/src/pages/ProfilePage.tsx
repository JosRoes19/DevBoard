import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Check } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { PasswordInput } from '@/components/molecules/PasswordInput';
import { AppShell } from '@/components/templates/AppShell';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuthStore } from '@/store/auth.store';

export function ProfilePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const changePassword = useAuthStore((s) => s.changePassword);

  const [name, setName] = useState(user?.name ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user?.name]);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError(null);
    setProfileSaved(false);

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setProfileError(t.profile.validation.nameMin);
      return;
    }

    setProfileSaving(true);
    try {
      await updateProfile({ name: trimmed });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t.auth.errors.generic);
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSaved(false);

    if (!currentPassword) {
      setPasswordError(t.profile.validation.currentPasswordRequired);
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError(t.profile.validation.newPasswordMin);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError(t.profile.validation.passwordsMismatch);
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSaved(true);
      setTimeout(() => setPasswordSaved(false), 3000);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : t.auth.errors.generic);
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <AppShell
      sectionTitle={t.profile.title}
      onCreateTaskClick={() => navigate('/board')}
    >
      <div className="flex max-w-[720px] flex-col gap-[20px]">
        <h1 className="text-[20px] font-bold text-[#f8fafc]">{t.profile.title}</h1>

        <form
          onSubmit={handleProfileSubmit}
          className="flex flex-col gap-[14px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <h2 className="text-[15px] font-bold text-[#f8fafc]">
            {t.profile.infoTitle}
          </h2>

          {profileError && (
            <div
              role="alert"
              className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
            >
              <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
              <span>{profileError}</span>
            </div>
          )}

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <label
              htmlFor="profile-name"
              className="text-[13px] font-medium text-[#94a3b8]"
            >
              {t.profile.nameLabel}
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (profileSaved) setProfileSaved(false);
              }}
              className="h-[36px] w-full rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] text-[13px] font-medium text-[#f8fafc] focus:border-[#6366f1] focus:outline-none sm:w-[320px]"
            />
          </div>

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <label
              htmlFor="profile-email"
              className="text-[13px] font-medium text-[#94a3b8]"
            >
              {t.profile.emailLabel}
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email ?? ''}
              disabled
              className="h-[36px] w-full rounded-[8px] border border-white/[0.05] bg-[#0f172a]/60 px-[12px] text-[13px] font-medium text-[#64748b] sm:w-[320px]"
            />
          </div>

          <div className="flex items-center justify-end gap-[12px] pt-[4px]">
            {profileSaved && (
              <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-[#10b981]">
                <Check className="size-[13px]" aria-hidden="true" />
                {t.profile.profileSavedMessage}
              </span>
            )}
            <Button type="submit" size="sm" isLoading={profileSaving}>
              {t.profile.saveProfileButton}
            </Button>
          </div>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          className="flex flex-col gap-[14px] rounded-[12px] border border-white/[0.07] bg-[#1e293b] px-[20px] py-[18px]"
        >
          <h2 className="text-[15px] font-bold text-[#f8fafc]">
            {t.profile.passwordTitle}
          </h2>

          {passwordError && (
            <div
              role="alert"
              className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
            >
              <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
              <span>{passwordError}</span>
            </div>
          )}

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <label
              htmlFor="profile-current-password"
              className="text-[13px] font-medium text-[#94a3b8]"
            >
              {t.profile.currentPasswordLabel}
            </label>
            <div className="w-full sm:w-[320px]">
              <PasswordInput
                id="profile-current-password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <label
              htmlFor="profile-new-password"
              className="text-[13px] font-medium text-[#94a3b8]"
            >
              {t.profile.newPasswordLabel}
            </label>
            <div className="w-full sm:w-[320px]">
              <PasswordInput
                id="profile-new-password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-[8px] sm:flex-row sm:items-center">
            <label
              htmlFor="profile-confirm-new-password"
              className="text-[13px] font-medium text-[#94a3b8]"
            >
              {t.profile.confirmNewPasswordLabel}
            </label>
            <div className="w-full sm:w-[320px]">
              <PasswordInput
                id="profile-confirm-new-password"
                autoComplete="new-password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-[12px] pt-[4px]">
            {passwordSaved && (
              <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-[#10b981]">
                <Check className="size-[13px]" aria-hidden="true" />
                {t.profile.passwordSavedMessage}
              </span>
            )}
            <Button type="submit" size="sm" isLoading={passwordSaving}>
              {t.profile.changePasswordButton}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
