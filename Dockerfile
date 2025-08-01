FROM oven/bun:1 AS base

FROM base AS builder
WORKDIR /usr/src/app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production
COPY . .
RUN bun build \
    --target=bun \
    --production \
    --bytecode \
    --external=sharp \
    --outdir=dist \
    ./index.ts

FROM base AS release
WORKDIR /app
RUN bun add --no-cache sharp
COPY --from=builder /usr/src/app/dist /app
EXPOSE 3000/tcp
CMD [ "bun", "--smol", "/app/index.js" ]
