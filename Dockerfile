# The Bun version matches packageManager in package.json.
FROM oven/bun:1.3.13
WORKDIR /app
COPY package.json bun.lock bunfig.toml tsconfig.json ./
RUN bun install --production --frozen-lockfile
COPY src ./src
RUN bun run bundle
ENV CULLGULL_IN_CONTAINER=1
CMD ["bun", "src/main.ts"]
