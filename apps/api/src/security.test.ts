import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app.js';
import { authRepository } from './repositories/auth.repository.js';
import { projectRepository } from './repositories/project.repository.js';
import { sprintRepository } from './repositories/sprint.repository.js';
import { taskRepository } from './repositories/task.repository.js';

vi.mock('./repositories/auth.repository.js', () => ({
  authRepository: {
    findByEmail: vi.fn(),
    findById: vi.fn(),
    findTokenVersion: vi.fn(),
    createUser: vi.fn(),
    updateName: vi.fn(),
    updatePassword: vi.fn(),
    incrementTokenVersion: vi.fn(),
  },
}));

vi.mock('./repositories/project.repository.js', () => ({
  projectRepository: {
    findAllForUser: vi.fn(),
    findById: vi.fn(),
    findByKey: vi.fn(),
    findMembership: vi.fn(),
    createProject: vi.fn(),
    updateProject: vi.fn(),
    deleteProject: vi.fn(),
    addMember: vi.fn(),
    removeMember: vi.fn(),
    updateMember: vi.fn(),
    findCustomRoleById: vi.fn(),
    findCustomRoleByName: vi.fn(),
    createCustomRole: vi.fn(),
    deleteCustomRole: vi.fn(),
    findGroupById: vi.fn(),
    findGroupByName: vi.fn(),
    createGroup: vi.fn(),
    deleteGroup: vi.fn(),
    findGroupMember: vi.fn(),
    addGroupMember: vi.fn(),
    removeGroupMember: vi.fn(),
  },
}));

vi.mock('./repositories/sprint.repository.js', () => ({
  sprintRepository: {
    findByProject: vi.fn(),
    findById: vi.fn(),
    findActiveInProject: vi.fn(),
    create: vi.fn(),
    updateStatus: vi.fn(),
    closeAndMoveUnfinishedToBacklog: vi.fn(),
  },
}));

vi.mock('./repositories/task.repository.js', () => ({
  taskRepository: {
    findByProject: vi.fn(),
    findById: vi.fn(),
    createWithNextCode: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
    addComment: vi.fn(),
    findCommentById: vi.fn(),
    deleteComment: vi.fn(),
  },
}));

describe('End-to-End Security Test Suite', () => {
  let app: FastifyInstance;
  let ownerToken: string;
  let devToken: string;
  let outsiderToken: string;

  const projectFixture = {
    id: 'proj-a',
    name: 'Project A',
    key: 'PROJA',
    description: '',
    accentColor: 'indigo',
    taskCounter: 1,
    ownerId: 'user-owner',
    createdAt: new Date(),
    updatedAt: new Date(),
    members: [],
    customRoles: [],
    groups: [],
    _count: { tasks: 0, sprints: 0 },
  };

  beforeAll(async () => {
    app = await buildApp({ logger: false });
    await app.ready();

    ownerToken = await app.jwt.sign({
      sub: 'user-owner',
      email: 'owner@devboard.dev',
      name: 'Owner',
      tokenVersion: 1,
    });
    devToken = await app.jwt.sign({
      sub: 'user-dev',
      email: 'dev@devboard.dev',
      name: 'Dev',
      tokenVersion: 1,
    });
    outsiderToken = await app.jwt.sign({
      sub: 'user-outsider',
      email: 'outsider@devboard.dev',
      name: 'Outsider',
      tokenVersion: 1,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authRepository.findTokenVersion).mockResolvedValue({ tokenVersion: 1 });
  });

  describe('1. Authentication & Token Revocation', () => {
    it('blocks unauthenticated access to all protected endpoints', async () => {
      const protectedCalls = [
        { method: 'GET' as const, url: '/api/auth/me' },
        { method: 'GET' as const, url: '/api/projects' },
        { method: 'POST' as const, url: '/api/projects' },
        { method: 'GET' as const, url: '/api/projects/proj-a/tasks' },
        { method: 'GET' as const, url: '/api/projects/proj-a/sprints' },
        { method: 'GET' as const, url: '/api/projects/proj-a/reports' },
        { method: 'PATCH' as const, url: '/api/tasks/task-1/move' },
      ];

      for (const call of protectedCalls) {
        const res = await app.inject(call);
        expect(res.statusCode).toBe(401);
      }
    });

    it('rejects tampered or malformed Bearer tokens', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/projects',
        headers: { authorization: 'Bearer invalid.jwt.signature' },
      });
      expect(res.statusCode).toBe(401);
    });

    it('rejects tokens whose tokenVersion has been revoked', async () => {
      vi.mocked(authRepository.findTokenVersion).mockResolvedValue({ tokenVersion: 2 });

      const res = await app.inject({
        method: 'GET',
        url: '/api/auth/me',
        headers: { authorization: `Bearer ${ownerToken}` },
      });
      expect(res.statusCode).toBe(401);
      expect(res.json<{ error: string }>().error).toBe('TOKEN_REVOKED');
    });
  });

  describe('2. Cross-Tenant IDOR & Privilege Escalation', () => {
    it('prevents an outsider from reading another user project, tasks, or reports', async () => {
      vi.mocked(projectRepository.findById).mockResolvedValue(projectFixture as never);
      vi.mocked(projectRepository.findMembership).mockResolvedValue(null);

      for (const url of [
        '/api/projects/proj-a',
        '/api/projects/proj-a/tasks',
        '/api/projects/proj-a/sprints',
        '/api/projects/proj-a/reports',
      ]) {
        const res = await app.inject({
          method: 'GET',
          url,
          headers: { authorization: `Bearer ${outsiderToken}` },
        });
        expect(res.statusCode).toBe(403);
      }
    });

    it('prevents a DEVELOPER member from performing ADMIN actions or deleting project', async () => {
      vi.mocked(projectRepository.findById).mockResolvedValue(projectFixture as never);
      vi.mocked(projectRepository.findMembership).mockResolvedValue({
        id: 'mem-1',
        projectId: 'proj-a',
        userId: 'user-dev',
        role: 'DEVELOPER',
        customRoleId: null,
        joinedAt: new Date(),
      });

      const adminCalls = [
        { method: 'PATCH' as const, url: '/api/projects/proj-a', payload: { name: 'Hacked' } },
        { method: 'DELETE' as const, url: '/api/projects/proj-a' },
        {
          method: 'POST' as const,
          url: '/api/projects/proj-a/members',
          payload: { email: 'x@devboard.dev', role: 'ADMIN' },
        },
        {
          method: 'POST' as const,
          url: '/api/projects/proj-a/roles',
          payload: { name: 'SuperAdmin' },
        },
      ];

      for (const call of adminCalls) {
        const res = await app.inject({
          ...call,
          headers: { authorization: `Bearer ${devToken}` },
        });
        expect(res.statusCode).toBe(403);
      }
    });

    it('prevents a user from deleting another user comment', async () => {
      vi.mocked(projectRepository.findById).mockResolvedValue(projectFixture as never);
      vi.mocked(projectRepository.findMembership).mockResolvedValue({
        id: 'mem-1',
        projectId: 'proj-a',
        userId: 'user-dev',
        role: 'DEVELOPER',
        customRoleId: null,
        joinedAt: new Date(),
      });
      vi.mocked(taskRepository.findCommentById).mockResolvedValue({
        id: 'c-1',
        content: 'Owner comment',
        taskId: 't-1',
        authorId: 'user-owner',
        createdAt: new Date(),
        updatedAt: new Date(),
        task: { projectId: 'proj-a' },
      });

      const res = await app.inject({
        method: 'DELETE',
        url: '/api/comments/c-1',
        headers: { authorization: `Bearer ${devToken}` },
      });
      expect(res.statusCode).toBe(403);
    });
  });

  describe('3. Cross-Project Reference Injection & Input Validation', () => {
    it('rejects assigning a sprint from a different project', async () => {
      vi.mocked(projectRepository.findById).mockResolvedValue(projectFixture as never);
      vi.mocked(projectRepository.findMembership).mockResolvedValue(null);
      vi.mocked(sprintRepository.findById).mockResolvedValue({
        id: 'sprint-other',
        name: 'Foreign Sprint',
        goal: '',
        status: 'ACTIVE',
        startDate: null,
        endDate: null,
        projectId: 'proj-OTHER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await app.inject({
        method: 'POST',
        url: '/api/projects/proj-a/tasks',
        headers: { authorization: `Bearer ${ownerToken}` },
        payload: {
          title: 'Cross-project sprint injection',
          sprintId: 'sprint-other',
        },
      });
      expect(res.statusCode).toBe(400);
      expect(res.json<{ error: string }>().error).toBe('INVALID_SPRINT');
    });

    it('rejects invalid input payloads with 400 VALIDATION_ERROR', async () => {
      const badPayloads = [
        {
          method: 'POST' as const,
          url: '/api/auth/register',
          payload: { name: 'A', email: 'not-an-email', password: '123' },
        },
        {
          method: 'POST' as const,
          url: '/api/projects',
          payload: { name: 'Valid', key: 'BAD-KEY!' },
        },
        {
          method: 'PATCH' as const,
          url: '/api/tasks/t-1/move',
          payload: { status: 'INVALID_STATUS', position: 1000 },
        },
      ];

      for (const call of badPayloads) {
        const res = await app.inject({
          ...call,
          headers: { authorization: `Bearer ${ownerToken}` },
        });
        expect(res.statusCode).toBe(400);
        expect(res.json<{ error: string }>().error).toBe('VALIDATION_ERROR');
      }
    });
  });

  describe('4. Security Headers & Error Masking', () => {
    it('sets defensive HTTP security headers on responses', async () => {
      const res = await app.inject({ method: 'GET', url: '/health' });
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBe('DENY');
      expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(res.headers['permissions-policy']).toBe(
        'camera=(), microphone=(), geolocation=()',
      );
      expect(res.headers['content-security-policy']).toBe(
        "default-src 'none'; frame-ancestors 'none'",
      );
    });
  });
});
