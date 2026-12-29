---
created: 2026-12-29
updated: 2026-12-29
---

# Container Files

All four are new, and sit at the repo root.

## Dockerfile

```dockerfile
# The Bun version matches packageManager in package.json.
FROM oven/bun:1.3.13
WORKDIR /app
COPY package.json bun.lock bunfig.toml tsconfig.json ./
RUN bun install --production --frozen-lockfile
COPY src ./src
RUN bun run bundle
ENV CULLGULL_IN_CONTAINER=1
CMD ["bun", "src/main.ts"]
```

- bun.lock installs unchanged on both systems. It already lists sharp's builds for Mac and Linux, and each install takes its own. The frozen install passed on a Mac and in the image, and CI runs it on Linux.
- `--production` leaves out the test and lint tools. The bundle does not need them.
- bunfig.toml sets how packages are laid out, and tsconfig.json tells Bun how to compile the page's JSX.
- The page is bundled while the image is built, so a restart does not bundle it again.

## .dockerignore

```text
# Leaves out everything but what the Dockerfile copies, so no key or saved data can get in.
*
!package.json
!bun.lock
!bunfig.toml
!tsconfig.json
!src
```

It lists what may enter, not what may not, so a private file added later stays out by default. It also keeps out node_modules, whose sharp is built for the Mac. An image built beside a planted .env and state file held neither.

## compose.yaml

```yaml
services:
  cullgull:
    build: .
    image: cullgull:local
    container_name: cullgull
    init: true
    restart: always
    ports:
      - '127.0.0.1:80:2285'
      - '127.0.0.1:2285:2285'
    volumes:
      # Mounted rather than passed as env_file, so that Bun reads it as it does under bun run dev.
      - type: bind
        source: .env
        target: /app/.env
        read_only: true
        bind:
          create_host_path: false
      - ./state:/app/state
```

### The Names Keep docker ps Clear

Without them, Compose names both after the folder and the service, as immich-cullgull-cullgull. A fixed container name allows only one container of that name at a time.

### .env Is Mounted, Not Passed As env_file

- Bun and Docker Compose read the same line differently. For a key written as `ab$cd#e`, Bun gives `ab` and Compose gives `ab#e`. Mounted, the file gives the server exactly what `bun run dev` gets. Compose still reads .env for itself, which [7-decisions.md](7-decisions.md) covers.
- A fixed .env is read at the container's next restart, so the restart loop over a missing setting ends by itself. With env_file it would go on until `docker compose up -d`.
- `create_host_path: false` makes Compose stop with "bind source path does not exist" when there is no .env. Without it, Docker may create a folder of that name.
- `docker compose up -d` does not notice an edited .env. `make restart` applies it, and the user guide says so.

### init Makes It Stop Promptly

Linux ignores a stop signal sent to a container's first process unless that process handles it, and Bun does not. `init: true` puts a small program first, which passes the signal on. The container then stopped in 0.2 seconds. Without it, Docker waited, then killed the server.

### restart: always Outlasts docker compose stop

A container stopped with `docker compose stop` starts again with Docker. `docker compose down` removes it, so `make stop` runs that.

## Makefile

```make
.PHONY: start stop restart logs

# Also builds, so it is how to update after pulling new code.
start:
	docker compose up -d --build

stop:
	docker compose down

# Applies an edited .env, but not new code.
restart:
	docker compose restart

logs:
	docker compose logs -f
```

On a Mac, make comes with Apple's command line tools, as git does, so it asks for nothing new. Bun scripts would need Bun, which the container spares the user.
