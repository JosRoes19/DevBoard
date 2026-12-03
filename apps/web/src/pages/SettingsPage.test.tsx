import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsPage } from '@/pages/SettingsPage';
import { useLocaleStore } from '@/store/locale.store';

function renderSettingsPage() {
  return render(
    <MemoryRouter initialEntries={['/settings']}>
      <SettingsPage />
    </MemoryRouter>,
  );
}

describe('SettingsPage', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('renders project info, team members, and saves changes', async () => {
    renderSettingsPage();

    expect(
      screen.getByRole('heading', { name: 'Configuración del proyecto' }),
    ).toBeInTheDocument();
    expect(screen.getByText('QA Team')).toBeInTheDocument();
    expect(screen.getByText('Backend Team')).toBeInTheDocument();

    const nameInput = screen.getByLabelText('Nombre del proyecto');
    fireEvent.change(nameInput, { target: { value: 'DevBoard Enterprise' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));
    expect(
      screen.getByRole('heading', { name: 'Project Settings' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete project' })).toBeInTheDocument();
  });
});
