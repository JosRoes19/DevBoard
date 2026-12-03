import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Sidebar } from '@/components/organisms/Sidebar';
import { useLocaleStore } from '@/store/locale.store';

describe('Sidebar project switcher', () => {
  beforeEach(() => {
    useLocaleStore.getState().setLocale('es');
  });

  it('opens project dropdown and selects another project', () => {
    const onSelectProject = vi.fn();

    render(
      <MemoryRouter>
        <Sidebar
          activeProjectName="DevBoard Core"
          activeProjectId="p1"
          projects={[
            { id: 'p1', key: 'DEV', name: 'DevBoard Core' },
            { id: 'p2', key: 'API', name: 'Auth & Gateway' },
          ]}
          onSelectProject={onSelectProject}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cambiar de proyecto' }));

    expect(screen.getByRole('option', { name: /DEV\s*DevBoard Core/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('option', { name: /API\s*Auth & Gateway/ }));

    expect(onSelectProject).toHaveBeenCalledWith('p2');
  });
});
