# syntax=docker/dockerfile:1.6
FROM node:18-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS builder
RUN apk add --no-cache libc6-compat
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/web/package.json ./apps/web/package.json
COPY apps/web/tailwind.config.js ./apps/web/tailwind.config.js
COPY apps/web/postcss.config.js ./apps/web/postcss.config.js
COPY apps/web/tsconfig.json ./apps/web/tsconfig.json
COPY apps/web/next.config.mjs ./apps/web/next.config.mjs
COPY apps/web/app ./apps/web/app
COPY apps/web/public ./apps/web/public
COPY apps/web/app/globals.css ./apps/web/app/globals.css
RUN pnpm install --frozen-lockfile --filter web...
RUN pnpm --filter web run build

FROM base AS prod
RUN apk add --no-cache libc6-compat
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json ./apps/web/package.json
RUN pnpm install --prod --frozen-lockfile --filter web...
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY apps/web/next.config.mjs ./apps/web/next.config.mjs

ENV NODE_ENV=production
WORKDIR /app/apps/web
EXPOSE 3000
CMD ["pnpm", "start"]
