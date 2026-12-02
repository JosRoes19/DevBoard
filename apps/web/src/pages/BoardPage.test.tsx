import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { BoardPage } from '@/pages/BoardPage';
import { useLocaleStore } from '@/store/locale.store';

function renderBoardPage() {
  return render(
    <MemoryRouter initialEntries={['/board']}>
      <BoardPage />
    </MemoryRouter>,
  );
}

describe('BoardPage', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('renders Kanban columns and initial tasks in Spanish', () => {
    renderBoardPage();

    expect(
      screen.getByRole('heading', { name: 'Ciclo 14 — Tablero Kanban' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Por hacer' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'En progreso' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Completado' })).toBeInTheDocument();
    expect(screen.getByText('DEV-101')).toBeInTheDocument();
    expect(screen.getByText('DEV-102')).toBeInTheDocument();
    expect(screen.getByText('DEV-103')).toBeInTheDocument();
  });

  it('switches board columns to English when EN is selected', () => {
    renderBoardPage();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));

    expect(
      screen.getByRole('heading', { name: 'Sprint 14 — Kanban Board' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'To Do' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'In Progress' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Done' })).toBeInTheDocument();
  });

  it('filters tasks by Alta prioridad', () => {
    renderBoardPage();

    fireEvent.click(screen.getByRole('button', { name: 'Alta prioridad' }));

    expect(screen.getByText('DEV-102')).toBeInTheDocument();
    expect(screen.queryByText('DEV-101')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
  });

  it('opens TaskModal, previews Markdown, and creates a new task', () => {
    renderBoardPage();

    fireEvent.click(screen.getByRole('button', { name: /Agregar tarea en Por hacer/ }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Crear tarea' }));
    expect(
      screen.getByText('El título de la tarea es obligatorio'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Título de la tarea'), {
      target: { value: 'Implementar endpoint de comentarios con Zod' },
    });
    fireEvent.change(screen.getByLabelText('Descripción en Markdown'), {
      target: { value: '### Descripción\nValidar payload con Zod.' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }));
    expect(screen.getByText('Descripción')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Crear tarea' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByText('Implementar endpoint de comentarios con Zod'),
    ).toBeInTheDocument();
  });
});
