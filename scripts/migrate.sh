#!/bin/bash
set -e

echo "=== Generando Prisma Client y aplicando migraciones ==="
npm run db:generate
npm run db:migrate
