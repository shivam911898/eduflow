# ─────────────────────────────────────────────────────────────────────────────
# EduFlow — production image
# Stage 1 builds the frontend (Vite) and bundles the server (esbuild) into a
# single self-contained dist/boot.js. Stage 2 ships only the build output, so
# the runtime image needs no node_modules.
# ─────────────────────────────────────────────────────────────────────────────

# ---- Stage 1: build ----
FROM node:22-bookworm-slim AS builder
WORKDIR /app

# Install dependencies against a reproducible lockfile first (better caching).
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Build frontend + server bundle.
COPY . .
RUN npm run build

# ---- Stage 2: runtime ----
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# The esbuild bundle is fully self-contained. We only need the bundle, the
# compiled static assets, and the SQL migrations (read at boot to create tables).
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/db/migrations ./db/migrations

# Run as the built-in non-root user.
USER node

EXPOSE 3000

# Lightweight healthcheck against the served app (no extra tools needed).
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/boot.js"]
