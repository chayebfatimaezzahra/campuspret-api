# syntax=docker/dockerfile:1
# Image de l'API CampusPrêt : construction multi-étapes, exécution non-root.

FROM node:24-alpine AS base
WORKDIR /app
# Installation des outils de compilation requis pour argon2 sur Alpine
RUN apk add --no-cache python3 make g++

FROM base AS build
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npx prisma generate && npm run typecheck

FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts \
 && npm uninstall --no-save --omit=dev --ignore-scripts prisma typescript \
 && npm cache clean --force

FROM base AS runtime
ENV NODE_ENV=production PORT=3000

RUN rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/bin/npm \
           /usr/local/bin/npx

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/src ./src
COPY package.json ./

USER node

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/v1/health > /dev/null || exit 1

CMD ["node", "src/server.ts"]