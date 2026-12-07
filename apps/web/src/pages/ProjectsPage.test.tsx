import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { useLocaleStore } from '@/store/locale.store';

function renderProjectsPage() {
  return render(
    <MemoryRouter initialEntries={['/projects']}>
      <ProjectsPage />
    </MemoryRouter>,
  );
}

describe('ProjectsPage', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('renders Projects Overview in Spanish by default', () => {
    renderProjectsPage();

    expect(screen.getByRole('heading', { name: 'Tus Proyectos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nuevo proyecto/ })).toBeInTheDocument();
    expect(screen.getByText('DEV')).toBeInTheDocument();
    expect(screen.getByText('API')).toBeInTheDocument();
    expect(screen.getByText('MOB')).toBeInTheDocument();
  });

  it('switches UI language between ES and EN cleanly', () => {
    renderProjectsPage();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));
    expect(screen.getByRole('heading', { name: 'Your Projects' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /New project/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'es' }));
    expect(screen.getByRole('heading', { name: 'Tus Proyectos' })).toBeInTheDocument();
  });

  it('filters projects by search query', () => {
    renderProjectsPage();

    const searchInput = screen.getByLabelText('Buscar proyectos o tareas');
    fireEvent.change(searchInput, { target: { value: 'Gateway' } });

    expect(screen.getByText('Auth & Gateway')).toBeInTheDocument();
    expect(screen.queryByText('DevBoard Mobile')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });
  });

  it('validates and creates a new project via modal', () => {
    renderProjectsPage();

    fireEvent.click(screen.getByRole('button', { name: /Nuevo proyecto/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Crear proyecto' }));
    expect(
      screen.getByText('El nombre del proyecto es obligatorio'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nombre del proyecto'), {
      target: { value: 'DevBoard Analítica' },
    });
    fireEvent.change(screen.getByLabelText('Clave (2-5 caracteres)'), {
      target: { value: 'ANL' },
    });
    fireEvent.change(screen.getByLabelText('Descripción'), {
      target: { value: 'Métricas de velocidad y avance.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear proyecto' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'DevBoard Analítica' }),
    ).toBeInTheDocument();
    expect(screen.getByText('ANL')).toBeInTheDocument();
  });

  it('opens three-dots menu with settings sections on each project card', () => {
    renderProjectsPage();

    fireEvent.click(
      screen.getByRole('button', { name: 'Configuración DevBoard Core' }),
    );

    expect(screen.getByRole('menuitem', { name: 'General' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Equipo y roles' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Grupos' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Eliminar proyecto' })).toBeInTheDocument();
  });
});
