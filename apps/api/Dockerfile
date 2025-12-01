# syntax=docker/dockerfile:1.6
FROM node:18-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS builder
RUN apk add --no-cache openssl
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY prisma ./prisma
COPY apps/api/package.json ./apps/api/package.json
RUN pnpm install --frozen-lockfile --filter api...
COPY apps/api ./apps/api
RUN pnpm --filter api run build
RUN pnpm --filter api exec prisma generate --schema=../../prisma/schema.prisma

FROM base AS prod
RUN apk add --no-cache bash netcat-openbsd
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma
COPY apps/api/package.json ./apps/api/package.json
RUN pnpm install --prod --frozen-lockfile --filter api...
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY scripts/wait-for-it.sh /usr/local/bin/wait-for-it.sh
RUN chmod +x /usr/local/bin/wait-for-it.sh

ENV NODE_ENV=production
WORKDIR /app/apps/api
EXPOSE 4000
CMD ["sh", "-c", "wait-for-it.sh ${DATABASE_HOST:-postgres} ${DATABASE_PORT:-5432} 40 && pnpm exec prisma migrate deploy --schema=../../prisma/schema.prisma && pnpm start"]
