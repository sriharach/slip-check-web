FROM node:22-bookworm-slim AS builder

WORKDIR /app

RUN corepack enable

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

ARG SLIP_VERIFY_ENDPOINT

ENV SLIP_VERIFY_ENDPOINT=${SLIP_VERIFY_ENDPOINT}

RUN yarn build

FROM scratch AS export
COPY --from=builder /app/out/ /out/