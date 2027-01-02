# syntax=docker/dockerfile:1

FROM node:26-alpine AS base
ENV CI=true
RUN npm install -g pnpm@12
WORKDIR /app

FROM base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile --store-dir /pnpm/store

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store
COPY tsconfig.json ./
COPY build ./build
COPY src ./src
RUN node --run build

FROM node:26-alpine AS runtime
ENV NODE_ENV=production
ENV EG_PORT=8080
WORKDIR /app

COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
COPY --chmod=755 <<'EOF' /usr/local/bin/docker-entrypoint.sh
#!/bin/sh
set -eu

if [ -d /export/static ]; then
  rm -rf /export/static/*
  cp -r /app/dist/static/. /export/static/
fi

exec "$@"
EOF

USER node
EXPOSE 8080
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "dist/server/server.js"]
