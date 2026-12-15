import { useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { PasswordInput } from '@/components/molecules/PasswordInput';
import { SegmentedTabs, type SegmentedTabOption } from '@/components/molecules/SegmentedTabs';
import { useTranslation } from '@/hooks/useTranslation';
import { createLoginSchema, createRegisterSchema } from '@/lib/schemas/auth.schema';

export type AuthMode = 'login' | 'register';

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

interface AuthCardProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onLogin: (values: { email: string; password: string }) => Promise<void>;
  onRegister: (values: { name: string; email: string; password: string }) => Promise<void>;
  isLoading?: boolean;
  serverError?: string | null;
  onClearServerError?: () => void;
}

export function AuthCard({
  mode,
  onModeChange,
  onLogin,
  onRegister,
  isLoading = false,
  serverError = null,
  onClearServerError,
}: AuthCardProps) {
  const { t } = useTranslation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const isLogin = mode === 'login';

  const authTabs: ReadonlyArray<SegmentedTabOption<AuthMode>> = useMemo(
    () => [
      { value: 'login', label: t.auth.loginTab },
      { value: 'register', label: t.auth.registerTab },
    ],
    [t],
  );

  const handleTabChange = (nextMode: AuthMode) => {
    setFieldErrors({});
    setInfoNotice(null);
    onClearServerError?.();
    onModeChange(nextMode);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInfoNotice(null);
    onClearServerError?.();

    if (isLogin) {
      const parsed = createLoginSchema(t).safeParse({ email, password });
      if (!parsed.success) {
        const errors: FieldErrors = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0];
          if (field === 'email' || field === 'password') {
            errors[field] ??= issue.message;
          }
        }
        setFieldErrors(errors);
        return;
      }
      setFieldErrors({});
      await onLogin(parsed.data);
      return;
    }

    const parsed = createRegisterSchema(t).safeParse({
      name,
      email,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === 'name' ||
          field === 'email' ||
          field === 'password' ||
          field === 'confirmPassword'
        ) {
          errors[field] ??= issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    await onRegister({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });
  };

  return (
    <section
      aria-label={isLogin ? t.auth.loginTab : t.auth.registerTab}
      className="flex w-full flex-col gap-[24px]"
    >
      <header className="flex flex-col gap-[8px]">
        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-[#f8fafc]">
          {t.auth.headline}
        </h1>
        <p className="text-[13px] leading-normal text-[#94a3b8]">
          {isLogin ? t.auth.loginSubtitle : t.auth.registerSubtitle}
        </p>
      </header>

      <SegmentedTabs
        options={authTabs}
        value={mode}
        onChange={handleTabChange}
        variant="underline"
        ariaLabel={t.auth.modeAria}
      />

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
        >
          <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {infoNotice && (
        <div
          role="status"
          className="flex items-start gap-[8px] rounded-[8px] border border-[#6366f1]/40 bg-[#6366f1]/10 px-[12px] py-[10px] text-[12px] text-[#c7d2fe]"
        >
          <Info className="mt-[1px] size-[15px] shrink-0 text-[#818cf8]" aria-hidden="true" />
          <span>{infoNotice}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[16px]">
        {!isLogin && (
          <FormField id="auth-name" label={t.auth.fullNameLabel} error={fieldErrors.name}>
            <Input
              id="auth-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder={t.auth.fullNamePlaceholder}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }}
              hasError={Boolean(fieldErrors.name)}
            />
          </FormField>
        )}

        <FormField id="auth-email" label={t.auth.emailLabel} error={fieldErrors.email}>
          <Input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder={t.auth.emailPlaceholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            hasError={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'auth-email-error' : undefined}
          />
        </FormField>

        <FormField
          id="auth-password"
          label={t.auth.passwordLabel}
          labelRight={
            isLogin ? (
              <button
                type="button"
                onClick={() => setInfoNotice(t.auth.errors.forgotPasswordSoon)}
                className="text-[11px] font-medium text-[#6366f1] transition-colors hover:text-[#818cf8] cursor-pointer"
              >
                {t.auth.forgotPassword}
              </button>
            ) : undefined
          }
          error={fieldErrors.password}
        >
          <PasswordInput
            id="auth-password"
            name="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            hasError={Boolean(fieldErrors.password)}
          />
        </FormField>

        {!isLogin && (
          <FormField
            id="auth-confirm-password"
            label={t.auth.confirmPasswordLabel}
            error={fieldErrors.confirmPassword}
          >
            <PasswordInput
              id="auth-confirm-password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="••••••••••••"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              hasError={Boolean(fieldErrors.confirmPassword)}
            />
          </FormField>
        )}

        <Button type="submit" fullWidth isLoading={isLoading} className="mt-[4px] py-[12px]">
          {isLogin ? t.auth.submitLogin : t.auth.submitRegister}
        </Button>
      </form>

      <div className="flex w-full gap-[12px]">
        <button
          type="button"
          onClick={() => setInfoNotice(t.auth.errors.oauthSoon)}
          className="flex flex-1 items-center justify-center rounded-[8px] border border-white/[0.08] bg-[#1e293b]/[0.35] py-[10px] text-[12px] font-medium text-[#f8fafc] transition-colors hover:bg-[#1e293b]/[0.6] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]"
        >
          {t.auth.continueGithub}
        </button>
        <button
          type="button"
          onClick={() => setInfoNotice(t.auth.errors.oauthSoon)}
          className="flex flex-1 items-center justify-center rounded-[8px] border border-white/[0.08] bg-[#1e293b]/[0.35] py-[10px] text-[12px] font-medium text-[#f8fafc] transition-colors hover:bg-[#1e293b]/[0.6] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]"
        >
          {t.auth.continueGoogle}
        </button>
      </div>
    </section>
  );
}
