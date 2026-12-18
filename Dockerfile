FROM node:22.23.4-alpine AS builder

WORKDIR /app

RUN corepack enable

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

ARG ENDPOINT

ENV ENDPOINT=${ENDPOINT}

RUN yarn build

FROM node:22.23.4-alpine
WORKDIR /app

COPY --from=builder --chown=root:root /app/public/ ./public
COPY --from=builder --chown=root:root /app/.next/standalone ./
COPY --from=builder --chown=root:root /app/.next/static ./.next/static

CMD ["node", "server.js"]