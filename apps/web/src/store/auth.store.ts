import { create } from 'zustand';
import { ApiError, apiRequest, setUnauthorizedHandler } from '@/lib/api';
import { useProjectsStore } from '@/store/projects.store';
import { useSprintsStore } from '@/store/sprints.store';
import { useTasksStore } from '@/store/tasks.store';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarColor?: string;
}

interface AuthResponse {
  user: AuthUser;
  token: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isValidating: boolean;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  validateSession: () => Promise<void>;
  updateProfile: (payload: { name: string }) => Promise<void>;
  changePassword: (payload: { currentPassword: string; newPassword: string }) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const TOKEN_STORAGE_KEY = 'devboard_token';
const USER_STORAGE_KEY = 'devboard_user';

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function persistSession(user: AuthUser, token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function clearPersistedSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

const initialToken = readStoredToken();
const initialUser = readStoredUser();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialUser,
  token: initialToken,
  isAuthenticated: Boolean(initialToken && initialUser),
  isLoading: false,
  isValidating: false,
  error: null,

  login: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        body: payload,
      });
      useProjectsStore.setState({ projects: [], activeProjectId: '', searchQuery: '' });
      useTasksStore.setState({ tasks: [] });
      useSprintsStore.setState({ sprints: [] });
      persistSession(data.user, data.token);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo iniciar sesión.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiRequest<AuthResponse>('/auth/register', {
        method: 'POST',
        body: payload,
      });
      useProjectsStore.setState({ projects: [], activeProjectId: '', searchQuery: '' });
      useTasksStore.setState({ tasks: [] });
      useSprintsStore.setState({ sprints: [] });
      persistSession(data.user, data.token);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo completar el registro.';
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  validateSession: async () => {
    const token = readStoredToken();
    if (!token) {
      if (get().isAuthenticated) {
        get().logout();
      }
      return;
    }
    set({ isValidating: true });
    try {
      const data = await apiRequest<{ user: AuthUser }>('/auth/me', { token });
      persistSession(data.user, token);
      set({
        user: data.user,
        token,
        isAuthenticated: true,
        isValidating: false,
      });
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 404)) {
        get().logout();
      }
      set({ isValidating: false });
    }
  },

  updateProfile: async (payload) => {
    const data = await apiRequest<{ user: AuthUser }>('/auth/me', {
      method: 'PATCH',
      body: payload,
    });
    const token = readStoredToken();
    if (token) {
      persistSession(data.user, token);
    }
    set({ user: data.user });
  },

  changePassword: async (payload) => {
    const data = await apiRequest<{ message: string; token?: string }>(
      '/auth/change-password',
      {
        method: 'POST',
        body: payload,
      },
    );
    const currentUser = get().user;
    if (data.token && currentUser) {
      persistSession(currentUser, data.token);
      set({ token: data.token });
    }
  },

  logout: () => {
    const currentToken = get().token ?? readStoredToken();
    if (currentToken) {
      void apiRequest('/auth/logout', {
        method: 'POST',
        token: currentToken,
      }).catch(() => {
        // Ignore network/401 errors during logout cleanup
      });
    }
    clearPersistedSession();
    useProjectsStore.setState({ projects: [], activeProjectId: '', searchQuery: '' });
    useTasksStore.setState({ tasks: [] });
    useSprintsStore.setState({ sprints: [] });
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  clearError: () => {
    set({ error: null });
  },
}));

setUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});
