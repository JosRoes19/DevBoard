import { useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { PasswordInput } from '@/components/molecules/PasswordInput';
import { SegmentedTabs, type SegmentedTabOption } from '@/components/molecules/SegmentedTabs';
import { loginSchema, registerSchema } from '@/lib/schemas/auth.schema';

export type AuthMode = 'login' | 'register';

const AUTH_TABS: ReadonlyArray<SegmentedTabOption<AuthMode>> = [
  { value: 'login', label: 'Iniciar sesión' },
  { value: 'register', label: 'Registrarse' },
];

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
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const isLogin = mode === 'login';

  const handleTabChange = (nextMode: AuthMode) => {
    setFieldErrors({});
    onClearServerError?.();
    onModeChange(nextMode);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onClearServerError?.();

    if (isLogin) {
      const parsed = loginSchema.safeParse({ email, password });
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

    const parsed = registerSchema.safeParse({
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
      aria-label={isLogin ? 'Iniciar sesión' : 'Registrarse'}
      className="flex w-full max-w-[420px] flex-col gap-[18px] rounded-[14px] border border-[#334155] bg-[#1e293b] p-[28px]"
    >
      <SegmentedTabs
        options={AUTH_TABS}
        value={mode}
        onChange={handleTabChange}
        ariaLabel="Modo de autenticación"
      />

      <header className="flex flex-col gap-[6px]">
        <h1 className="text-[18px] font-bold leading-tight text-[#f8fafc]">
          {isLogin ? 'Bienvenido de vuelta' : 'Crea tu cuenta'}
        </h1>
        <p className="text-[12px] leading-normal text-[#94a3b8]">
          {isLogin
            ? 'Ingresa tus credenciales para acceder a tus tableros.'
            : 'Regístrate para gestionar tus proyectos, backlog y sprints.'}
        </p>
      </header>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-[8px] rounded-[8px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-[12px] py-[10px] text-[12px] text-[#fca5a5]"
        >
          <AlertCircle className="mt-[1px] size-[15px] shrink-0 text-[#ef4444]" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[18px]">
        {!isLogin && (
          <FormField id="auth-name" label="Nombre completo" error={fieldErrors.name}>
            <Input
              id="auth-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="José Rodríguez"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }}
              hasError={Boolean(fieldErrors.name)}
            />
          </FormField>
        )}

        <FormField id="auth-email" label="Correo electrónico" error={fieldErrors.email}>
          <Input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jose.rodriguez@devboard.io"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            hasError={Boolean(fieldErrors.email)}
          />
        </FormField>

        <FormField id="auth-password" label="Contraseña" error={fieldErrors.password}>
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
            label="Confirmar contraseña"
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

        <Button type="submit" fullWidth isLoading={isLoading}>
          {isLogin ? 'Entrar a DevBoard' : 'Crear cuenta'}
        </Button>
      </form>

      <p className="text-[11px] text-[#64748b]">
        JWT + bcrypt · Sesión segura de 7 días
      </p>
    </section>
  );
}
