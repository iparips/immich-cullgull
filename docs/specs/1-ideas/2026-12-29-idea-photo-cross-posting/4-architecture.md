---
created: 2026-12-29
updated: 2026-12-29
---

# Architecture and Data

## 6. Architecture

### Options

|                 | A: inside immich-cullgull                             | B: standalone photo-poster       |
|-----------------|-------------------------------------------------------|----------------------------------|
| Stack           | Bun, TypeScript, React, sharp, SQLite                 | Python, FastAPI, Pillow, SQLite  |
| Reuse           | Immich and Mistral clients, tags, album adding, build | None                             |
| Queueing photos | Add to the album while culling                        | Add to the album in Immich       |
| Cost            | Grows a public repo whose promise is a local page     | A second codebase and photo grid |

Recommendation: option A. It gives one place to cull and queue, and most of the plumbing exists.

### One Container, Two Immich Keys

- Culling and posting share one container and one process. The publisher uses its own Immich key, which can tag and describe photos but not delete them.
- The separate key stops a posting bug from deleting photos. It does not contain a break-in, since both keys sit in one process.
- Separate ports limit that risk: the internet reaches only the image port, which does nothing but look up a token.

### Parts

- Culling port: the page as it is now, plus a link to the Posts page. It already adds photos to albums. It is published on 127.0.0.1 only, and never through Tailscale.
- Tailscale runs inside the container, with its own machine name, from the Instagram milestone on.
- Posts port: the inbox, previews, history, settings and OAuth callbacks, through Tailscale Serve. Only your own Tailscale devices reach it.
- Image port: prepared images at temporary addresses and nothing else, through Tailscale Funnel.
- The posting album is the only link between culling and posting. The publisher changes nothing in Immich but post/ tags and descriptions.

The Compose file sets restart always, keeps settings in .env and keeps data in mounted folders. The container has its own network. It calls Immich through the port Immich opens on the computer, never through a public address, as [its own spec](../../2-active/2026-12-29b-docker-container/index.md) settles.

Moving Cullgull into Docker needs the culling port to listen beyond 127.0.0.1 inside the container, and its state folder mounted.

The publisher checks Immich every 15 minutes, and again just before each slot.

### Code Layout

Three top-level folders under src replace the flat list of packages:

| Folder  | Holds                                            | From these packages                                                                                                                       |
|---------|--------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| shared  | Only what both sides use                         | mistral, concurrency, the reading and tagging parts of immich, the photo and album types in wire, the general web-serving parts of server |
| culling | The culling page and its server                  | culling, compare, cropping, levelling, photo-ids, page, page-api, and the rest of immich, wire, server and wiring                         |
| posting | Inbox, drafting, schedule, platforms, Posts page | New                                                                                                                                       |

- Culling and posting never import each other, and shared imports neither. src/main.ts alone starts both.
- Immich code that trashes, archives, uploads or crops photos sits in culling, so posting cannot import it. Saving a description is new code in posting.
- After the refactor, code moves to shared only once posting needs it.
- Each side has its own page bundle, routes, settings and Immich key.
- Screenshot summaries stay in culling, since they start from its grid.
- Fallow's boundary rules enforce the imports, so a breach fails the build.

The refactor comes first, as [its own spec](../../3-archive/2026-12-29-code-separation/index.md). It only moves and splits files: behaviour, addresses, saved state and settings stay the same, and the existing tests pass with only their imports changed. ESLint's package rule assumes packages sit directly under src, so it changes too.

## 7. Data Model

| Table    | Holds                                                                                                                                  |
|----------|----------------------------------------------------------------------------------------------------------------------------------------|
| account  | platform, server, username, encrypted tokens, expiry, limits                                                                           |
| settings | album ID, schedule, time zone, paused                                                                                                  |
| post     | Immich tag ID (unique), name, last changed, stage: inbox, drafting, waiting, ready or done, and any error holding it                   |
| photo    | post ID, Immich asset ID, position, description, alt text, whether edited                                                              |
| delivery | post ID and platform (unique together), caption, whether edited, state, remote media IDs, container ID, post ID, link, error, attempts |
| image    | delivery ID, photo ID, file path, random token, expiry                                                                                 |

- Delivery states: pending, publishing, published, failed, unknown.
- A tag makes one post, ever. A photo given the tag of a published post returns to the inbox for a new group.
- Tags and descriptions live in Immich, and the tables hold a copy. Photos with no group are found by comparing the album with the tags, not stored.
- The database and prepared images live in a mounted folder that git ignores.
