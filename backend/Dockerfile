# NMS-EOC API. Built by GitHub Actions (.github/workflows/deploy.yml), pulled by the server.
FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# Dependencies first so they cache between builds. postinstall runs `prisma generate`,
# which needs the schema and config (and a placeholder URL - nothing connects at build time).
COPY package.json package-lock.json prisma.config.ts tsconfig.json ./
COPY prisma ./prisma
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN npm ci

COPY . .
RUN npm run build

# Dev dependencies stay installed: prisma.config.ts needs dotenv and the seed/admin
# scripts run with tsx (`docker compose run --rm api npx tsx prisma/seed.ts`).
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 DATABASE_URL=
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && exec node dist/server.js"]
