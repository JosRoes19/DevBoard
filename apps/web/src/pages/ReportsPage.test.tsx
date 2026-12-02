import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ReportsPage } from '@/pages/ReportsPage';
import { useLocaleStore } from '@/store/locale.store';

function renderReportsPage() {
  return render(
    <MemoryRouter initialEntries={['/reports']}>
      <ReportsPage />
    </MemoryRouter>,
  );
}

describe('ReportsPage', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('renders KPIs and burndown chart in Spanish and switches to English', () => {
    renderReportsPage();

    expect(
      screen.getByRole('heading', { name: 'Métricas de Ciclo 14' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Velocidad')).toBeInTheDocument();
    expect(screen.getByText('24 pts')).toBeInTheDocument();
    expect(screen.getByText('Gráfico de avance — Ciclo 14')).toBeInTheDocument();
    expect(screen.getByText('Día 1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));
    expect(
      screen.getByRole('heading', { name: 'Sprint 14 Metrics' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Velocity')).toBeInTheDocument();
    expect(screen.getByText('Burndown Chart — Sprint 14')).toBeInTheDocument();
  });
});
