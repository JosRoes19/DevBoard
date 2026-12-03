import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictError, UnauthorizedError } from '../domain/errors.js';
import { authRepository } from '../repositories/auth.repository.js';
import { authService } from './auth.service.js';

vi.mock('../repositories/auth.repository.js', () => ({
  authRepository: {
    findByEmail: vi.fn(),
    findById: vi.fn(),
    findByIdWithPassword: vi.fn(),
    findTokenVersion: vi.fn(),
    createUser: vi.fn(),
    updateProfile: vi.fn(),
    updatePassword: vi.fn(),
    incrementTokenVersion: vi.fn(),
  },
}));

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registers a new user with hashed password', async () => {
    vi.mocked(authRepository.findByEmail).mockResolvedValue(null);
    vi.mocked(authRepository.createUser).mockImplementation(async (data) => ({
      id: 'user-1',
      name: data.name,
      email: data.email,
      avatarColor: data.avatarColor,
      createdAt: new Date(),
    }));

    const user = await authService.register({
      name: 'Demo User',
      email: 'Demo@DevBoard.dev',
      password: 'password123',
    });

    expect(user.email).toBe('demo@devboard.dev');
    expect(authRepository.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'demo@devboard.dev',
        name: 'Demo User',
      }),
    );
  });

  it('throws ConflictError if email is already registered', async () => {
    vi.mocked(authRepository.findByEmail).mockResolvedValue({
      id: 'u1',
      name: 'Existing',
      email: 'demo@devboard.dev',
      avatarColor: '#6366F1',
      passwordHash: 'hash',
      createdAt: new Date(),
    });

    await expect(
      authService.register({
        name: 'Demo',
        email: 'demo@devboard.dev',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('throws UnauthorizedError on invalid login email', async () => {
    vi.mocked(authRepository.findByEmail).mockResolvedValue(null);

    await expect(
      authService.login({ email: 'missing@devboard.dev', password: 'secret' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('updates profile name trimmed', async () => {
    vi.mocked(authRepository.findById).mockResolvedValue({
      id: 'u1',
      name: 'Old Name',
      email: 'demo@devboard.dev',
      avatarColor: '#6366F1',
      createdAt: new Date(),
    });
    vi.mocked(authRepository.updateProfile).mockResolvedValue({
      id: 'u1',
      name: 'New Name',
      email: 'demo@devboard.dev',
      avatarColor: '#6366F1',
      createdAt: new Date(),
    });

    const updated = await authService.updateProfile('u1', { name: '  New Name  ' });
    expect(updated.name).toBe('New Name');
    expect(authRepository.updateProfile).toHaveBeenCalledWith('u1', { name: 'New Name' });
  });

  it('rejects changePassword when current password is wrong', async () => {
    const bcrypt = await import('bcryptjs');
    const hash = await bcrypt.default.hash('correct-pw', 10);
    vi.mocked(authRepository.findByIdWithPassword).mockResolvedValue({
      id: 'u1',
      name: 'Demo',
      email: 'demo@devboard.dev',
      avatarColor: '#6366F1',
      passwordHash: hash,
      createdAt: new Date(),
    });

    await expect(
      authService.changePassword('u1', {
        currentPassword: 'wrong-password',
        newPassword: 'new-password-123',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(authRepository.updatePassword).not.toHaveBeenCalled();
  });

  it('updates password and returns incremented tokenVersion', async () => {
    const bcrypt = await import('bcryptjs');
    const hash = await bcrypt.default.hash('correct-pw', 10);
    vi.mocked(authRepository.findByIdWithPassword).mockResolvedValue({
      id: 'u1',
      name: 'Demo',
      email: 'demo@devboard.dev',
      avatarColor: '#6366F1',
      passwordHash: hash,
      createdAt: new Date(),
    });
    vi.mocked(authRepository.updatePassword).mockResolvedValue({
      id: 'u1',
      name: 'Demo',
      email: 'demo@devboard.dev',
      tokenVersion: 1,
    });

    const res = await authService.changePassword('u1', {
      currentPassword: 'correct-pw',
      newPassword: 'new-password-123',
    });

    expect(res.tokenVersion).toBe(1);
    expect(authRepository.updatePassword).toHaveBeenCalledWith('u1', expect.any(String));
  });

  it('increments tokenVersion on logout', async () => {
    await authService.logout('u1');
    expect(authRepository.incrementTokenVersion).toHaveBeenCalledWith('u1');
  });
});
