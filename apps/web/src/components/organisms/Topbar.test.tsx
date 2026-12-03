import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Topbar } from '@/components/organisms/Topbar';
import { useLocaleStore } from '@/store/locale.store';

describe('Topbar user menu', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('opens avatar dropdown and triggers profile and logout actions', () => {
    const onProfileClick = vi.fn();
    const onLogoutClick = vi.fn();

    render(
      <Topbar
        projectName="DevBoard Core"
        sectionTitle="Proyectos"
        searchQuery=""
        onSearchChange={vi.fn()}
        userInitials="AT"
        userName="Audit Tester"
        userEmail="audit@devboard.dev"
        onProfileClick={onProfileClick}
        onLogoutClick={onLogoutClick}
      />,
    );

    const avatarButton = screen.getByRole('button', { name: 'Menú de usuario' });
    fireEvent.click(avatarButton);

    expect(screen.getByText('Audit Tester')).toBeInTheDocument();
    expect(screen.getByText('audit@devboard.dev')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('menuitem', { name: 'Editar perfil' }));
    expect(onProfileClick).toHaveBeenCalledTimes(1);

    fireEvent.click(avatarButton);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));
    expect(onLogoutClick).toHaveBeenCalledTimes(1);
  });
});
