#!/bin/bash
set -e

echo "=== DevBoard Open Source Setup ==="

if [ ! -f .env ]; then
  echo "Creando .env desde .env.example..."
  cp .env.example .env
fi

echo "Instalando dependencias..."
npm install

echo "Levantando PostgreSQL con Docker Compose..."
docker compose up -d

echo "Esperando a que PostgreSQL esté listo..."
until docker compose exec -T db pg_isready -U devboard -d devboard >/dev/null 2>&1; do
  sleep 1
done

echo "Generando Prisma Client y aplicando migraciones..."
npm run db:generate
npm run db:migrate

echo "Cargando datos iniciales (seed)..."
npm run db:seed

echo ""
echo "=== Listo! Ejecuta 'npm run dev' para iniciar API y Frontend ==="
