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
  it('renders login view matching Figma structure', () => {
    renderAuthCard('login');

    expect(screen.getByRole('tab', { name: 'Iniciar sesión' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('heading', { name: 'Bienvenido de vuelta' })).toBeInTheDocument();
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar a DevBoard' })).toBeInTheDocument();
    expect(screen.getByText('JWT + bcrypt · Sesión segura de 7 días')).toBeInTheDocument();
  });

  it('shows validation errors on empty login submit', () => {
    const { onLogin } = renderAuthCard('login');

    fireEvent.click(screen.getByRole('button', { name: 'Entrar a DevBoard' }));

    expect(screen.getByText('El correo electrónico es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('submits valid login credentials', async () => {
    const { onLogin } = renderAuthCard('login');

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'jose.rodriguez@devboard.io' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'supersecret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar a DevBoard' }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith({
        email: 'jose.rodriguez@devboard.io',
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

    fireEvent.change(screen.getByLabelText('Nombre completo'), {
      target: { value: 'José Rodríguez' },
    });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'jose@devboard.io' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'supersecret123' },
    });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
      target: { value: 'different123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
    expect(onRegister).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
      target: { value: 'supersecret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => {
      expect(onRegister).toHaveBeenCalledWith({
        name: 'José Rodríguez',
        email: 'jose@devboard.io',
        password: 'supersecret123',
      });
    });
  });
});
