import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthCard, type AuthMode } from '@/components/organisms/AuthCard';

function renderAuthCard(
  initialMode: AuthMode = 'login',
  overrides?: {
    onLogin?: (values: { email: string; password: string }) => Promise<void>;
    onRegister?: (values: { name: string; email: string; password: string }) => Promise<void>;
    onModeChange?: (mode: AuthMode) => void;
    serverError?: string | null;
  },
) {
  const onLogin = overrides?.onLogin ?? vi.fn().mockResolvedValue(undefined);
  const onRegister = overrides?.onRegister ?? vi.fn().mockResolvedValue(undefined);
  const onModeChange = overrides?.onModeChange ?? vi.fn();

  render(
    <AuthCard
      mode={initialMode}
      onModeChange={onModeChange}
      onLogin={onLogin}
      onRegister={onRegister}
      serverError={overrides?.serverError ?? null}
    />,
  );

  return { onLogin, onRegister, onModeChange };
}

describe('AuthCard', () => {
  it('renders login view matching updated Figma design', () => {
    renderAuthCard('login');

    expect(
      screen.getByRole('heading', { name: 'Tu flujo de ingeniería, sin fricción.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Iniciar sesión' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Crear cuenta' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '¿Olvidaste tu clave?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar\s*→/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continuar con GitHub' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continuar con Google' })).toBeInTheDocument();
  });

  it('shows validation errors on empty login submit', () => {
    const { onLogin } = renderAuthCard('login');

    fireEvent.click(screen.getByRole('button', { name: /Continuar\s*→/ }));

    expect(screen.getByText('El correo electrónico es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('submits valid login credentials', async () => {
    const { onLogin } = renderAuthCard('login');

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'dev@devboard.io' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'supersecret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continuar\s*→/ }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith({
        email: 'dev@devboard.io',
        password: 'supersecret123',
      });
    });
  });

  it('toggles password visibility', () => {
    renderAuthCard('login');

    const passwordInput = screen.getByLabelText('Contraseña');
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('validates password confirmation and submits register form', async () => {
    const { onRegister } = renderAuthCard('register');

    expect(
      screen.queryByRole('button', { name: '¿Olvidaste tu clave?' }),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nombre completo'), {
      target: { value: 'Dev Board' },
    });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'dev@devboard.io' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'supersecret123' },
    });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
      target: { value: 'different123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Crear cuenta\s*→/ }));

    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
    expect(onRegister).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
      target: { value: 'supersecret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Crear cuenta\s*→/ }));

    await waitFor(() => {
      expect(onRegister).toHaveBeenCalledWith({
        name: 'Dev Board',
        email: 'dev@devboard.io',
        password: 'supersecret123',
      });
    });
  });

  it('shows informational notice when clicking forgot password or OAuth buttons', () => {
    renderAuthCard('login');

    fireEvent.click(screen.getByRole('button', { name: '¿Olvidaste tu clave?' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      /recuperación por correo estará disponible próximamente/i,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Continuar con GitHub' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      /inicio de sesión con GitHub y Google estará disponible próximamente/i,
    );
  });
});
