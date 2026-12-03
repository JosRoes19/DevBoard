import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/templates/ProtectedRoute';
import { AuthPage } from '@/pages/AuthPage';
import { BacklogPage } from '@/pages/BacklogPage';
import { BoardPage } from '@/pages/BoardPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SprintsPage } from '@/pages/SprintsPage';
import { useAuthStore } from '@/store/auth.store';

export function App() {
  const validateSession = useAuthStore((s) => s.validateSession);

  useEffect(() => {
    void validateSession();
  }, [validateSession]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/register" element={<AuthPage initialMode="register" />} />
        <Route path="/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
        <Route path="/board" element={<ProtectedRoute><BoardPage /></ProtectedRoute>} />
        <Route path="/backlog" element={<ProtectedRoute><BacklogPage /></ProtectedRoute>} />
        <Route path="/sprints" element={<ProtectedRoute><SprintsPage /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
