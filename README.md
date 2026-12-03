# DevBoard

Plataforma **open source** de gestión de proyectos y tableros Kanban para equipos de desarrollo, diseñada como proyecto de portafolio profesional y pensada para que cualquier persona pueda usarla, adaptarla y desplegarla en su propia infraestructura. Incluye gestión de proyectos, backlog, sprints, tareas con Markdown, comentarios, soporte multi-idioma (`ES`/`EN`) y tipado estricto de extremo a extremo.

> Estado: Aplicación full-stack funcional (Frontend + Backend Fastify + PostgreSQL/Prisma + Docker). Siguiente paso opcional: CI/CD y despliegue en la nube.

## Open Source y Auto-despliegue

DevBoard es software libre bajo licencia **MIT**. Puedes clonarlo, modificarlo y desplegarlo libremente para uso personal, equipos pequeños o proyectos propios usando Docker y PostgreSQL.

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | React + TypeScript (Vite), TailwindCSS, Zustand, @dnd-kit |
| Backend | Node.js + TypeScript (Fastify), Prisma ORM, Zod |
| Base de datos | PostgreSQL |
| Autenticación | JWT + bcrypt |
| Infraestructura | Docker, Docker Compose, Bash |
| Testing | Vitest |
| DevOps (fase posterior) | GitHub Actions, AWS (ECR, App Runner/ECS) |

## Características

- Autenticación con registro/login (JWT + bcrypt).
- CRUD de proyectos por usuario.
- Tablero Kanban con columnas To Do / In Progress / Done y Drag & Drop persistido en base de datos.
- Backlog de tareas y gestión de sprints (crear, iniciar, cerrar).
- Detalle de tarea: descripción en Markdown, prioridad, asignado, etiquetas (Bug, Feature, Refactor) y comentarios.
- Entorno Dockerizado con scripts de automatización en Bash.
- Tests unitarios con Vitest.

## Arquitectura

### Backend: Clean Architecture

El backend separa responsabilidades en capas para mantener el dominio independiente de la infraestructura:

```
src/
├── routes/          # Definición de endpoints y esquemas Zod
├── controllers/     # Adaptación HTTP -> casos de uso
├── services/        # Lógica de negocio
├── repositories/    # Acceso a datos (Prisma)
├── domain/          # Entidades y tipos del dominio
└── lib/             # Utilidades, configuración, clientes
```

Reglas:

- TypeScript estricto: sin uso de `any`.
- Validación de entrada/salida de la API con Zod.
- Los controladores no contienen lógica de negocio.
- Los repositorios son la única capa que conoce Prisma.

### Frontend: Atomic Design

```
src/
├── components/
│   ├── atoms/       # Botones, inputs, badges, iconos
│   ├── molecules/   # Tarjetas de tarea, campos compuestos
│   ├── organisms/   # Columnas Kanban, header, modales
│   └── templates/   # Layouts de página
├── pages/           # Vistas
├── store/           # Estado global con Zustand
├── hooks/           # Hooks reutilizables
└── lib/             # Cliente API, utilidades
```

## Estructura del repositorio

```
DevBoard/
├── apps/
│   ├── web/         # Frontend React + Vite
│   └── api/         # Backend Node.js + Fastify + Prisma
├── docker-compose.yml
├── scripts/
│   ├── setup.sh     # Setup inicial del entorno
│   └── migrate.sh   # Migraciones de Prisma
├── docs/
│   └── adr/         # Architecture Decision Records
└── README.md
```

> La estructura puede ajustarse durante la Fase 0; este documento se mantiene como fuente de verdad.

## Requisitos previos

- Zorin OS (o cualquier distro basada en Ubuntu/Debian).
- Node.js LTS (v20 o v22) instalado vía [NVM](https://github.com/nvm-sh/nvm).
- Docker y Docker Compose (plugin `docker compose`).
- Git y GitHub CLI (`gh`).
- Usuario agregado al grupo `docker`.

## Puesta en marcha

```bash
# 1. Clonar el repositorio
git clone https://github.com/JosRoes19/DevBoard.git
cd DevBoard

# 2. Instalar dependencias
npm install

# 3. Levantar la base de datos
docker compose up -d

# 4. Aplicar migraciones y seed
npm run db:migrate
npm run db:seed

# 5. Iniciar en modo desarrollo
npm run dev
```

## Variables de entorno

Crea un archivo `.env` en la raíz (o en cada app según corresponda):

```env
# Base de datos
DATABASE_URL="postgresql://devboard:devboard_pass@localhost:5433/devboard?schema=public"

# Autenticación
JWT_SECRET="cambia-este-valor"
JWT_EXPIRES_IN="7d"

# API
PORT=3000
NODE_ENV=development
```

> Nunca commitees el archivo `.env`. Usa `.env.example` como plantilla.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia frontend y backend en modo desarrollo |
| `npm run build` | Compila para producción |
| `npm run lint` | Ejecuta el linter |
| `npm run typecheck` | Verificación de tipos |
| `npm test` | Ejecuta los tests con Vitest |
| `npm run db:migrate` | Aplica migraciones de Prisma |
| `npm run db:seed` | Puebla la base de datos |
| `./scripts/setup.sh` | Automatiza el setup inicial |

## Vistas y flujos implementados (`apps/web`)

- **Autenticación (`/login`, `/register`):** Layout dividido con validación Zod y cambio de modo.
- **Proyectos (`/projects`):** Resumen de proyectos, creación mediante modal y selección de espacio de trabajo.
- **Tablero Kanban (`/board`):** Columnas *To Do / In Progress / Done*, Drag & Drop con `@dnd-kit`, filtros y modal de creación/edición de tareas.
- **Backlog (`/backlog`):** Listado agrupado por sprint y backlog general con panel lateral de detalle, descripción Markdown y comentarios.
- **Sprints (`/sprints`):** Creación, inicio y cierre de sprints con acceso directo a métricas.
- **Reportes (`/reports`):** KPIs del sprint y gráfica Burndown.
- **Configuración (`/settings`):** Información general del proyecto y gestión de miembros/roles.
- **Internacionalización:** Selector `ES` / `EN` persistente en toda la aplicación.

## Roadmap

- [x] Fase -1: Configuración del entorno local (`verify-env.sh`, `.gitignore`).
- [x] Fase 0: Diseño UI/UX en Figma y estructura base del monorepo + Prisma.
- [x] Fase 1 (UI): Vistas completas de Frontend, Atomic Design, i18n y tests unitarios con Vitest.
- [x] Fase 2: Backend (`apps/api` con Fastify) + esquema completo en Prisma / PostgreSQL.
- [x] Fase 3: Autenticación real (JWT + bcrypt) y protección de rutas.
- [x] Fase 4: Persistencia end-to-end (Proyectos, Sprints, Tareas, Drag & Drop, Comentarios).
- [ ] Fase 5: CI/CD con GitHub Actions y despliegue reproducible.

## Decisiones de arquitectura (ADRs)

Las decisiones relevantes se documentan en `docs/adr/` siguiendo el formato:

```
# N. Título de la decisión

## Contexto
## Decisión
## Consecuencias
```

Primeras decisiones previstas:

- ADR 001: Fastify sobre Express por rendimiento y validación de esquemas.
- ADR 002: Prisma como ORM por seguridad de tipos y migraciones declarativas.
- ADR 003: Monorepo con `apps/web` y `apps/api`.
- ADR 004: Zod como única fuente de validación en los límites del sistema.

## Testing

```bash
npm test
```

Se priorizan tests de servicios y casos de uso del backend, además de utilidades compartidas.

## Licencia

MIT.
