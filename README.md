# RifaBlast

Plataforma SaaS para disparo de campanhas de rifas via WhatsApp usando Evolution API, filas BullMQ, limites por plano com Stripe Subscriptions e UI em Next.js.

## Stack
- Front-end: Next.js 14 (App Router) + Tailwind + shadcn-ready
- Back-end: Node.js + Express + Prisma + PostgreSQL
- Filas: BullMQ + Redis
- Auth: JWT
- Pagamento: Stripe Billing (plans STARTER, PRO, TURBO)
- Integração WhatsApp: Evolution API

## Estrutura
- `apps/web` – frontend Next.js
- `apps/api` – API Express (auth, contatos, campanhas, Stripe, Evolution)
- `packages/queue` – worker BullMQ para disparos
- `prisma/` – schema Prisma
- `.env.example` – variáveis necessárias

## Como rodar
1) Instale dependências na raiz: `pnpm install` (ou `npm install`/`yarn`).
2) Copie `.env.example` para `.env` e preencha.
3) Migração banco: `pnpm --filter api prisma:migrate` ou `npx prisma migrate dev` na raiz.
4) Suba serviços:
   - API: `pnpm dev:api`
   - Worker: `pnpm dev:worker`
   - Web: `pnpm dev:web`
5) Acesse `http://localhost:3000`.

## Docker / Portainer
- Arquivos prontos: `docker-compose.yml`, `apps/api/Dockerfile`, `packages/queue/Dockerfile`, `apps/web/Dockerfile`, `.dockerignore`, `scripts/wait-for-it.sh`.
- Stack inclui: Postgres (volume `pgdata`), Redis, API (porta 4000), Worker (sem porta), Web (porta 3000), rede `rifanet`.
- Variáveis em `.env` são carregadas via `env_file`. Ajuste `DATABASE_URL` apenas se necessário; compose já sobrepõe para apontar para `postgres`.
- Deploy no Portainer:
  1. Stacks → Add Stack → Git (ou Upload).
  2. Aponte para o repositório/branch contendo `docker-compose.yml` ou cole o conteúdo.
  3. Adicione o conteúdo do `.env` no campo “Environment variables” ou faça upload do arquivo.
  4. Deploy Stack.
- Rodar migrações Prisma em produção: `docker exec -it <api_container> pnpm exec prisma migrate deploy --schema=../../prisma/schema.prisma`.
- Reiniciar o worker: `docker restart <worker_container>`.
- Atualizar stack: `git pull` no host (ou atualizar repositório Git referenciado), e redeploy da stack no Portainer.

## Stripe
- Configure preços nas variáveis `STRIPE_PRICE_STARTER/PRO/TURBO`.
- Webhook: aponte para `POST /stripe/webhook`.
- Portal do cliente: `POST /stripe/create-portal`.

## Evolution API
- Defina `EVOLUTION_API_BASE` e `EVOLUTION_API_KEY`.
- Conecte pelo endpoint `/instance/qrcode`; status em `/instance/status`.

## Fluxo principal
1. Registrar/login (JWT).
2. Subir CSV de contatos e criar listas.
3. Criar campanha com variáveis `{nome} {numero} {link}`.
4. Fila BullMQ processa e envia via Evolution respeitando limite do plano.
5. Logs e contadores salvos em `MessageLog` e `Campaign`.
