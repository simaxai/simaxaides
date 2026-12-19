# ── Stage 1: build the SPA + install all dependencies ───────────────────────
FROM node:22-bookworm AS build
WORKDIR /app

# Native modules (sqlite3) build against these; kept only in this stage.
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY tsconfig.json vite.config.ts index.html ./
COPY src ./src
COPY public ./public
RUN npm run build

# ── Stage 2: lean runtime ──────────────────────────────────────────────────
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY --from=build /app/node_modules ./node_modules

COPY server ./server
COPY --from=build /app/dist ./dist

# Uploads live here — mount a volume (or swap for object storage).
RUN mkdir -p /app/server/uploads/posts /app/server/uploads/avatars \
    && chown -R node:node /app
USER node

EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD node -e "fetch('http://127.0.0.1:3001/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server/src/index.js"]
