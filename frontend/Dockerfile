# ---- Stage 1: Builder ----
FROM node:20-alpine AS builder
WORKDIR /app

# Copy workspace manifests first (layer cache for npm ci)
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
COPY shared/package.json ./shared/

# Install all dependencies
RUN npm ci

# Copy all source code (shared/src/ is required by the frontend)
COPY . .

# Build the React app (tsc + vite build → frontend/dist/)
RUN npm run build --workspace=frontend


# ---- Stage 2: Production (nginx) ----
FROM nginx:alpine AS production

# Copy the built SPA assets
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

# Copy nginx config (SPA routing + /api proxy to backend)
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
