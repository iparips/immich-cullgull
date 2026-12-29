---
created: 2026-12-29
updated: 2026-12-29
---

# Run Cullgull in a Docker container

## Motivation

Cullgull runs only while a terminal window holds `bun start` open. Closing the window or restarting the computer stops it.

It is also to gain a second job, posting photos on a schedule, which needs a program that is always on. Moving the page as it is into a container first keeps that change apart from any posting code.

## In Scope

### Running it

- `make start`, in the repo's folder, builds the image and starts the page in the background. The computer needs Docker, but not Bun.
- The container restarts after a crash, and starts whenever Docker starts.
- After pulling new code, `make start` replaces the running version.
- `make stop` stops it for good, `make restart` applies an edited .env, and `make logs` follows the log.
- The container is the only way to run Cullgull, per [D3](../2-design/7-decisions.md). `bun start` is gone.
- `make logs` shows what the terminal shows with `bun run dev`, including the message naming a missing setting.
- With a setting missing, the container keeps restarting and logging that message until .env is fixed. With no .env at all, Docker Compose itself says so and starts nothing.

### Reaching the page

- The container's page opens at http://cullgull.localhost, with no port number, per [D2](2-decisions.md). Everything works there, changes to photos included.
- http://localhost:2285 and http://127.0.0.1:2285 keep working. The browser ties saved groups, crops and the thumbnail size to the address, so those saved before stay there and do not show at the new one.
- Only the computer it runs on can open the page. Docker publishes ports 80 and 2285 on 127.0.0.1 alone.
- Inside the container, the server must listen beyond 127.0.0.1, or Docker cannot pass requests to it. With `bun run dev` it still listens on 127.0.0.1 only.
- The check that refuses requests from other websites accepts the new address, and is otherwise as strict as before.

### Settings and saved data

- The container reads the same .env as `bun run dev`, and that file needs no edit to switch between them.
- An Immich address naming localhost, 127.0.0.1 or [::1] means the computer, not the container. The container reaches Immich through the port open there, per [D1](2-decisions.md).
- Any other Immich address is used as written.
- Logs and error messages name the Immich address the container used, so they may say host.docker.internal where .env says localhost.
- The container uses the repo's state folder, so photos already looked at, unpicked favourites and recent albums carry over. They outlast rebuilding or removing the container.
- The image holds neither .env nor the state folder, so a shared image leaks no key.

### What stays the same

- Everything on the page, and every request to Immich and Mistral.
- What `bun start` did, now named `bun run dev`, which developing the page still needs.

### Docs

- README.md: how to start, update and stop the container, with `bun run dev` under Contributing. It gives the new address, and says that Linux is untested.
- docs/user/8-settings-and-saved-data.md: how to apply a changed setting to the container, and that groups belong to the address they were made at.

## Out of Scope

- Tailscale, a second Immich key and the posting ports. The [posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/6-milestones-and-risks.md) puts them in its third and later milestones.
- Publishing the image to a registry. It is built from the repo's own files.

## References

### Task

- src/main.ts - open first: it sets the listening address, and finds dist and state beside src
- src/culling/server/server-config.ts - open when adding a setting: it reads and checks .env
- src/culling/server/request-guard.ts - open when adding the new address: it lists those the page answers to
- package.json - open when writing the image: the bundle command and the pinned Bun version

### Project

- [Architecture of photo cross-posting](../../../1-ideas/2026-12-29-idea-photo-cross-posting/4-architecture.md) - open for what the container must later hold

## Checked Facts

Checked in a throwaway container on 2026-12-29, with the pinned Bun version on a Mac:

- The page bundles, and sharp rotates an image.
- localhost:2283 and 127.0.0.1:2283 are refused, and host.docker.internal:2283 answers.
- A server listening on 127.0.0.1 in the container cannot be reached from the computer. One on 0.0.0.0 can, with its port published on 127.0.0.1.
- With port 80 published on 127.0.0.1, http://cullgull.localhost arrives with that name as both Host and Origin, with no port.
