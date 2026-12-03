import bcrypt from 'bcryptjs';
import { ConflictError, NotFoundError, UnauthorizedError } from '../domain/errors.js';
import { authRepository, type PublicUser } from '../repositories/auth.repository.js';

const AVATAR_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4'] as const;

function pickAvatarColor(email: string): string {
  const code = email.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length] ?? '#6366F1';
}

export const authService = {
  async register(input: { name: string; email: string; password: string }): Promise<PublicUser> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await authRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictError('An account with this email already exists', 'EMAIL_TAKEN');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    return authRepository.createUser({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      avatarColor: pickAvatarColor(normalizedEmail),
    });
  },

  async login(input: { email: string; password: string }): Promise<PublicUser> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await authRepository.findByEmail(normalizedEmail);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarColor: user.avatarColor,
      createdAt: user.createdAt,
    };
  },

  async getMe(userId: string): Promise<PublicUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }
    return user;
  },

  async updateProfile(userId: string, input: { name: string }): Promise<PublicUser> {
    const existing = await authRepository.findById(userId);
    if (!existing) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }
    return authRepository.updateProfile(userId, { name: input.name.trim() });
  },

  async getTokenVersion(userId: string): Promise<number> {
    const record = await authRepository.findTokenVersion(userId);
    return record?.tokenVersion ?? 0;
  },

  async logout(userId: string): Promise<void> {
    await authRepository.incrementTokenVersion(userId);
  },

  async changePassword(
    userId: string,
    input: { currentPassword: string; newPassword: string },
  ): Promise<{ id: string; name: string; email: string; tokenVersion: number }> {
    const user = await authRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const isValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Current password is incorrect', 'INVALID_CREDENTIALS');
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 10);
    return authRepository.updatePassword(userId, passwordHash);
  },
};
