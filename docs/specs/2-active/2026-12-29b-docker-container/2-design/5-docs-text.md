---
created: 2026-12-29
updated: 2026-12-29
---

# Docs Text

## README.md, Getting Started

Replaces lines 32 to 37. The heading "API Key Permissions" and its table follow, unchanged.

```markdown
You need a running Immich server and [Docker](https://www.docker.com). This was written against Immich v4.0.1 and Docker Desktop on a Mac. Other versions and Linux are untested.

1. Clone this repo.
2. In Immich, create an API key under Account Settings, API Keys, with the [permissions below](#api-key-permissions).
3. Copy .env.example to .env, then fill in your Immich address and the key.
4. Run `make start` in the repo's folder. It needs ports 80 and 2285. If Docker says one is in use, stop what uses it and run the command again.
5. Open http://cullgull.localhost. http://localhost:2285 works too, and still has [the groups you made there](docs/user/8-settings-and-saved-data.md#kept-in-the-browser).

The page runs in the background, and starts whenever Docker does.

- To update it, pull the new code, then run `make start` again.
- To stop it, run `make stop`.
- If the page does not open, run `make logs` to see why.
```

## README.md, Contributing

A new first paragraph:

```markdown
To work on the page, install [Bun](https://bun.sh) and run `bun install`. Run `make stop`, then `bun run dev`, which serves the page at http://localhost:2285 without Docker. Press Ctrl-C to stop it.
```

## docs/user/8-settings-and-saved-data.md

Line 5, under Settings, becomes:

```markdown
Settings live in .env. After changing one, run `make restart`.

An Immich address naming localhost means your computer. Messages show it as host.docker.internal, the name Docker gives it.
```

Line 24, the first paragraph under Kept in the Browser, becomes:

```markdown
Groups are kept for each album, in the browser you made them in and at the address you made them at. Groups made at http://localhost:2285 do not show at http://cullgull.localhost, and crops and the thumbnail size are kept apart in the same way. Clearing the browser's data for an address also clears its groups. With one album open in two tabs, the last change to the groups wins.
```

The rest of the page holds for `bun run dev` too, since the container uses the same state folder.

## Pages 7 And 9 Of The User Guide

Twice in docs/user/7-summarising-screenshots.md, and under A Slow Page or a Crashed Tab in docs/user/9-troubleshooting.md, "start the page again" becomes "run `make restart`".
