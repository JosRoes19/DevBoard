import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { BacklogPage } from '@/pages/BacklogPage';
import { useLocaleStore } from '@/store/locale.store';

function renderBacklogPage() {
  return render(
    <MemoryRouter initialEntries={['/backlog']}>
      <BacklogPage />
    </MemoryRouter>,
  );
}

describe('BacklogPage', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('renders sprint and backlog sections with DEV-102 detail panel open', () => {
    renderBacklogPage();

    expect(screen.getByRole('region', { name: 'Ciclo 14' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Lista general' })).toBeInTheDocument();
    expect(screen.getByText('DEV-106')).toBeInTheDocument();
    expect(screen.getByText('Descripción (Markdown)')).toBeInTheDocument();
    expect(screen.getByText('Comentarios (2)')).toBeInTheDocument();
  });

  it('switches detail panel when clicking another task and adds a comment', () => {
    renderBacklogPage();

    fireEvent.click(screen.getByText('Notificaciones en tiempo real con WebSockets'));
    expect(screen.getByText('Comentarios (0)')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('Escribe un comentario...');
    fireEvent.change(input, {
      target: { value: 'Revisando arquitectura del socket.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(screen.getByText('Comentarios (1)')).toBeInTheDocument();
    expect(
      screen.getByText('Revisando arquitectura del socket.'),
    ).toBeInTheDocument();
  });

  it('translates Backlog view to English when EN is selected', () => {
    renderBacklogPage();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));

    expect(screen.getByRole('region', { name: 'Sprint 14' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'General Backlog' })).toBeInTheDocument();
    expect(screen.getByText('Description (Markdown)')).toBeInTheDocument();
  });

  it('deletes a task after two-step confirmation from the detail panel', () => {
    renderBacklogPage();

    fireEvent.click(screen.getByText('Notificaciones en tiempo real con WebSockets'));
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar tarea' }));
    fireEvent.click(screen.getByRole('button', { name: '¿Confirmar?' }));

    expect(
      screen.queryByText('Notificaciones en tiempo real con WebSockets'),
    ).not.toBeInTheDocument();
  });
});
