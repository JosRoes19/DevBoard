import { prisma } from '../lib/prisma.js';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  createdAt: Date;
}

export interface UserWithPassword extends PublicUser {
  passwordHash: string;
  tokenVersion?: number;
}

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  avatarColor: true,
  createdAt: true,
} as const;

export const authRepository = {
  async findByEmail(email: string): Promise<UserWithPassword | null> {
    return prisma.user.findUnique({
      where: { email },
      select: { ...publicUserSelect, passwordHash: true },
    });
  },

  async findById(id: string): Promise<PublicUser | null> {
    return prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
  },

  async findByIdWithPassword(id: string): Promise<UserWithPassword | null> {
    return prisma.user.findUnique({
      where: { id },
      select: { ...publicUserSelect, passwordHash: true },
    });
  },

  async createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
    avatarColor: string;
  }): Promise<PublicUser> {
    return prisma.user.create({
      data,
      select: publicUserSelect,
    });
  },

  async updateProfile(id: string, data: { name: string }): Promise<PublicUser> {
    return prisma.user.update({
      where: { id },
      data,
      select: publicUserSelect,
    });
  },

  async findTokenVersion(id: string): Promise<{ tokenVersion: number } | null> {
    return prisma.user.findUnique({
      where: { id },
      select: { tokenVersion: true },
    });
  },

  async incrementTokenVersion(id: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { tokenVersion: { increment: 1 } },
    });
  },

  async updatePassword(
    id: string,
    passwordHash: string,
  ): Promise<{ id: string; name: string; email: string; tokenVersion: number }> {
    return prisma.user.update({
      where: { id },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
      select: {
        id: true,
        name: true,
        email: true,
        tokenVersion: true,
      },
    });
  },
};
