import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SprintsPage } from '@/pages/SprintsPage';
import { useLocaleStore } from '@/store/locale.store';

function renderSprintsPage() {
  return render(
    <MemoryRouter initialEntries={['/sprints']}>
      <SprintsPage />
    </MemoryRouter>,
  );
}

describe('SprintsPage', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('renders Sprints Management in Spanish and switches to English', () => {
    renderSprintsPage();

    expect(
      screen.getByRole('heading', { name: 'Gestión de Ciclos' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('Sprint 14 — Kanban & Drag/Drop').length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole('button', { name: 'Cerrar ciclo' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));
    expect(
      screen.getByRole('heading', { name: 'Sprints Management' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Close Sprint' }),
    ).toBeInTheDocument();
  });

  it('starts a planned sprint and creates a new sprint via modal', () => {
    renderSprintsPage();

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar ciclo' }));
    expect(screen.getAllByText('Activo')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: /Crear ciclo/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nombre del ciclo'), {
      target: { value: 'Ciclo 16 — Analítica' },
    });
    fireEvent.change(screen.getByLabelText('Fecha de inicio'), {
      target: { value: '2026-01-01' },
    });
    fireEvent.change(screen.getByLabelText('Fecha de fin'), {
      target: { value: '2026-01-15' },
    });
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Crear ciclo' }).find(
        (btn) => btn.getAttribute('type') === 'submit',
      )!,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Ciclo 16 — Analítica')).toBeInTheDocument();
  });
});
