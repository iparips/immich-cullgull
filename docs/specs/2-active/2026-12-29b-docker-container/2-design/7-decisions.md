---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: Design

No decision is open. D1 and D2 were settled with the requirements.

## D3: Is the container the only way to run Cullgull? [resolved 2026-12-29]

### Decision

Option 2. The user: "make it always start in a container", then "use the makefile and remove bun start". They asked after the build, so it is a commit of its own.

### Problem

The README offers `bun start` in a terminal and `docker compose up -d` in the background, and both need port 2285.

Scenario: a new user reads Getting Started and wants the page open.

### Option 1: Keep Both Ways

The user picks one of two sets of steps.

Pros
- The page runs without Docker.

Cons
- Two ways to start, stop and update, which cannot run together.

### Option 2: The Container Alone, Through A Makefile

The user runs `make start`. `make stop`, `make restart` and `make logs` do the rest.

Pros
- One set of steps, and no Bun to install.

Cons
- Docker is now required.

### Recommendation

Option 2: the page should always be on. The old command stays as `bun run dev`, since rebuilding the image after every edit would slow work on the page.

## Assumptions

- No value in .env holds a dollar sign or an unclosed quote. Compose reads .env for its own use even though it is mounted. It warned about the value `ab$cd#e`, and refused to start on `a${b` and on `"abc`, all of which Bun accepts. Immich and Mistral keys are plain letters and digits, so a real file should not meet this. If one does, Compose names the bad value, and the user corrects it.
- An Immich address naming localhost uses http, as Immich's standard setup does. With https, the certificate would name localhost while the container asks for host.docker.internal. The connection would then fail, and the address would have to be one the certificate names.
- The server may run as root inside the container. On Docker Desktop, files in state still belong to the user. On Linux they would belong to root, as the requirements already say.
- A computer restart behaves like a restart of Docker. Trials covered a crash but not a restart, which would have stopped the user's other containers. If it fails, the acceptance check for it shows so, and the fix is in compose.yaml or in Docker Desktop's settings.
