FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

FROM node:26-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Placeholders only so module-level init (Stripe, auth) doesn't crash during build.
# Real values are injected at runtime via env_file.
RUN STRIPE_SECRET_KEY=sk_build STRIPE_WEBHOOK_SECRET=whsec_build STRIPE_PRO_PRICE_ID=price_build \
    BETTER_AUTH_SECRET=build-secret DATABASE_URL=postgres://u:p@localhost:5432/db \
    npm run build

# One-shot job applying SQL migrations (needs drizzle-kit, a devDependency)
FROM builder AS migrate
CMD ["npx", "drizzle-kit", "migrate"]

FROM node:26-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
