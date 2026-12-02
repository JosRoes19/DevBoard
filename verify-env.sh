#!/bin/bash
set -e

echo "=== Verificación de Entorno DevBoard ==="

# Node
if command -v node &>/dev/null; then
  echo "✅ Node.js: $(node --version)"
else
  echo "❌ Node.js no encontrado"; exit 1
fi

# npm
if command -v npm &>/dev/null; then
  echo "✅ npm: $(npm --version)"
else
  echo "❌ npm no encontrado"; exit 1
fi

# Docker
if command -v docker &>/dev/null; then
  if docker info &>/dev/null; then
    echo "✅ Docker: $(docker --version) (daemon accesible)"
  else
    echo "⚠️  Docker instalado pero el daemon no es accesible sin sudo. ¿Agregaste tu usuario al grupo docker?"
  fi
else
  echo "❌ Docker no encontrado"; exit 1
fi

# Docker Compose (plugin)
if docker compose version &>/dev/null; then
  echo "✅ Docker Compose: $(docker compose version --short)"
else
  echo "❌ Docker Compose plugin no encontrado"; exit 1
fi

# Git
if command -v git &>/dev/null; then
  echo "✅ Git: $(git --version)"
else
  echo "❌ Git no encontrado"; exit 1
fi

# gh (opcional pero recomendado)
if command -v gh &>/dev/null; then
  echo "✅ GitHub CLI: $(gh --version | head -n1)"
else
  echo "⚠️  GitHub CLI no instalado"
fi

echo ""
echo "=== Entorno listo para Fase 0 ==="