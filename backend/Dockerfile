# ---- Stage 1: Builder ----
FROM node:20-alpine AS builder
WORKDIR /app

# Copy workspace manifests first (layer cache for npm ci)
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
COPY shared/package.json ./shared/

# Install all dependencies (dev included — needed for prisma generate + webpack build)
RUN npm ci

# Copy all source code
COPY . .

# prisma generate doesn't connect to the DB but Prisma 7 still validates env("DATABASE_URL")
# in the schema during parsing. Provide a dummy URL so the build stage doesn't need a real DB.
ARG DATABASE_URL=postgresql://localhost:5432/build
ENV DATABASE_URL=${DATABASE_URL}

# Generate the Prisma client
RUN cd backend && npx prisma generate

# Compile the NestJS app via webpack (outputs to backend/dist/main.js)
RUN npm run build --workspace=backend


# ---- Stage 2: Production ----
FROM node:20-alpine AS production
WORKDIR /app

# Build tools required to compile the bcrypt native addon
RUN apk add --no-cache python3 make g++

# Copy workspace manifests and install all dependencies
# (dev deps are kept because ts-node + prisma are needed for the seed step)
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
COPY shared/package.json ./shared/
RUN npm ci

# Copy the webpack bundle from builder
COPY --from=builder /app/backend/dist ./backend/dist

# Copy Prisma migrations, schema, and seed script
COPY backend/prisma ./backend/prisma

# Copy TypeScript configs needed by ts-node when running the seed
COPY backend/prisma.config.ts ./backend/prisma.config.ts
COPY backend/tsconfig.json ./backend/tsconfig.json
COPY backend/tsconfig.seed.json ./backend/tsconfig.seed.json

# Same dummy URL needed here — real DATABASE_URL is injected by docker-compose at runtime
ARG DATABASE_URL=postgresql://localhost:5432/build
ENV DATABASE_URL=${DATABASE_URL}

# Generate the Prisma client so seed.ts can import it at runtime
RUN cd backend && npx prisma generate

# Copy and make executable the startup entrypoint
COPY backend/docker-entrypoint.sh ./backend/docker-entrypoint.sh
RUN chmod +x ./backend/docker-entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["/app/backend/docker-entrypoint.sh"]
