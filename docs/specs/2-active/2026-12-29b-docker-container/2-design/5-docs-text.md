---
created: 2026-12-29
updated: 2026-12-29
---

# Docs Text

## README.md, Getting Started

Replaces lines 32 to 37. The heading "API Key Permissions" and its table follow, unchanged.

```markdown
You need a running Immich server, and either [Bun](https://bun.sh) or [Docker](https://www.docker.com). This was written against Immich v4.0.1, and other versions are untested.

1. Clone this repo.
2. In Immich, create an API key under Account Settings, API Keys, with the [permissions below](#api-key-permissions).
3. Copy .env.example to .env, then fill in your Immich address and the key.
4. Start the page in one of the two ways below, not both at once.

### Start It in a Terminal

This needs Bun, and the page runs until you close the terminal.

1. Run `bun install` in the repo's folder.
2. Run `bun start`, then open http://localhost:2285. Press Ctrl-C in the terminal to stop it.

### Keep It Running With Docker

This needs Docker but not Bun. The page runs in the background, and starts whenever Docker does. It was written for Docker Desktop on a Mac, and Linux is untested.

1. Run `docker compose up -d` in the repo's folder. It needs ports 80 and 2285. If Docker says one is in use, stop what uses it and run the command again.
2. Open http://cullgull.localhost. http://localhost:2285 works too, and still has [the groups you made there](docs/user/8-settings-and-saved-data.md#kept-in-the-browser).

- To update it, pull the new code, then run `docker compose up -d --build`.
- To stop it, run `docker compose down`.
- If the page does not open, run `docker compose logs` to see why.
```

## docs/user/8-settings-and-saved-data.md

Line 5, under Settings, becomes:

```markdown
Settings live in .env. After changing one, start the page again: press Ctrl-C and run `bun start`, or run `docker compose restart` if you use Docker.

With Docker, an Immich address naming localhost still means your computer. Messages then show it as host.docker.internal.
```

Line 24, the first paragraph under Kept in the Browser, becomes:

```markdown
Groups are kept for each album, in the browser you made them in and at the address you made them at. Groups made at http://localhost:2285 do not show at http://cullgull.localhost, and crops and the thumbnail size are kept apart in the same way. Clearing the browser's data for an address also clears its groups. With one album open in two tabs, the last change to the groups wins.
```

The rest of the page holds for both ways of running, since the container uses the same state folder.
