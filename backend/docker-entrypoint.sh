#!/bin/sh
set -e

cd /app/backend

echo ">> Applying database migrations..."
npx prisma migrate deploy

echo ">> Seeding demo data..."
npx prisma db seed

echo ">> Starting API server..."
exec node /app/backend/dist/main
