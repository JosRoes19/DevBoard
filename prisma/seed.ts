import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) {
  throw new Error('DATABASE_URL is required to run seed');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash('devboard123', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@devboard.dev' },
    update: {},
    create: {
      name: 'Demo Admin',
      email: 'admin@devboard.dev',
      passwordHash,
      avatarColor: '#6366F1',
    },
  });

  const devUser = await prisma.user.upsert({
    where: { email: 'dev@devboard.dev' },
    update: {},
    create: {
      name: 'Demo Developer',
      email: 'dev@devboard.dev',
      passwordHash,
      avatarColor: '#10B981',
    },
  });

  const project = await prisma.project.upsert({
    where: { key: 'DEV' },
    update: {},
    create: {
      name: 'DevBoard Core',
      key: 'DEV',
      description: 'Plataforma open source de gestión de proyectos y tableros Kanban.',
      taskCounter: 5,
      ownerId: adminUser.id,
      members: {
        create: [
          { userId: adminUser.id, role: 'ADMIN' },
          { userId: devUser.id, role: 'DEVELOPER' },
        ],
      },
    },
  });

  const existingSprints = await prisma.sprint.findMany({
    where: { projectId: project.id },
  });

  if (existingSprints.length === 0) {
    const sprint14 = await prisma.sprint.create({
      data: {
        name: 'Sprint 14',
        goal: 'Completar Drag & Drop persistente, Backlog y API REST',
        status: 'ACTIVE',
        startDate: new Date('2026-12-01T00:00:00Z'),
        endDate: new Date('2026-12-15T00:00:00Z'),
        projectId: project.id,
      },
    });

    await prisma.sprint.create({
      data: {
        name: 'Sprint 15',
        goal: 'Métricas avanzadas y CI/CD',
        status: 'PLANNED',
        projectId: project.id,
      },
    });

    const t1 = await prisma.task.create({
      data: {
        code: 'DEV-101',
        title: 'Configurar pipeline CI/CD en GitHub Actions',
        description: 'Automatizar lint, typecheck y tests en cada pull request.',
        status: 'TODO',
        priority: 'MEDIUM',
        position: 1000,
        tags: ['DevOps'],
        projectId: project.id,
        sprintId: sprint14.id,
        assigneeId: devUser.id,
      },
    });

    const t2 = await prisma.task.create({
      data: {
        code: 'DEV-102',
        title: 'Implementar Drag & Drop persistente con @dnd-kit',
        description:
          '## Criterios de aceptación\n- Usar `useSortable` y `DndContext`.\n- Optimistic update en Zustand al soltar la tarjeta.\n- Persistir nueva columna y orden vía `PATCH /api/tasks/:id/move`.',
        status: 'TODO',
        priority: 'HIGH',
        position: 2000,
        tags: ['Feature', 'Frontend'],
        projectId: project.id,
        sprintId: sprint14.id,
        assigneeId: adminUser.id,
      },
    });

    await prisma.task.createMany({
      data: [
        {
          code: 'DEV-103',
          title: 'Diseñar esquema de Prisma para Sprints y Tareas',
          description: 'Modelar relaciones entre proyectos, sprints, tareas y comentarios.',
          status: 'IN_PROGRESS',
          priority: 'HIGH',
          position: 1000,
          tags: ['Backend'],
          projectId: project.id,
          sprintId: sprint14.id,
          assigneeId: adminUser.id,
        },
        {
          code: 'DEV-104',
          title: 'Integrar editor Markdown con preview en tiempo real',
          description: 'Permitir alternar entre modo escritura y vista previa.',
          status: 'DONE',
          priority: 'LOW',
          position: 1000,
          tags: ['Feature'],
          projectId: project.id,
          sprintId: sprint14.id,
          assigneeId: devUser.id,
        },
        {
          code: 'DEV-105',
          title: 'Exportar métricas de velocidad de Sprint a CSV',
          description: 'Agregar botón de exportación en la vista de Reportes.',
          status: 'TODO',
          priority: 'LOW',
          position: 1000,
          tags: ['Reports'],
          projectId: project.id,
          sprintId: null,
          assigneeId: adminUser.id,
        },
      ],
    });

    await prisma.comment.createMany({
      data: [
        {
          content: 'Ya quedó listo el esquema base en Prisma para conectar el endpoint.',
          taskId: t2.id,
          authorId: devUser.id,
        },
        {
          content: 'Perfecto, conecto el optimistic rollback si falla la petición.',
          taskId: t2.id,
          authorId: adminUser.id,
        },
        {
          content: 'Revisar caché de npm en el workflow de GitHub Actions.',
          taskId: t1.id,
          authorId: adminUser.id,
        },
      ],
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
