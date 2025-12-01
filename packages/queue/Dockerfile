# syntax=docker/dockerfile:1.6
FROM node:18-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS builder
RUN apk add --no-cache openssl
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY prisma ./prisma
COPY packages/queue/package.json ./packages/queue/package.json
RUN pnpm install --frozen-lockfile --filter queue...
COPY packages/queue ./packages/queue
RUN pnpm --filter queue run build
RUN pnpm --filter queue exec prisma generate --schema=../../prisma/schema.prisma

FROM base AS prod
RUN apk add --no-cache bash netcat-openbsd
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma
COPY packages/queue/package.json ./packages/queue/package.json
RUN pnpm install --prod --frozen-lockfile --filter queue...
COPY --from=builder /app/packages/queue/dist ./packages/queue/dist
COPY scripts/wait-for-it.sh /usr/local/bin/wait-for-it.sh
RUN chmod +x /usr/local/bin/wait-for-it.sh

ENV NODE_ENV=production
WORKDIR /app/packages/queue
CMD ["sh", "-c", "wait-for-it.sh ${DATABASE_HOST:-postgres} ${DATABASE_PORT:-5432} 40 && wait-for-it.sh ${REDIS_HOST:-redis} ${REDIS_PORT:-6379} 40 && pnpm start"]
