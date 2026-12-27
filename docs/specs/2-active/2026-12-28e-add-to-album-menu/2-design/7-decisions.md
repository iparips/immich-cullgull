---
created: 2026-12-28
updated: 2026-12-28
---

# Design Decisions

No decision is open. D1 to D4 are settled in [the requirements](../1-requirements/decisions/1-index.md). How a new album is made is settled in [3-adding-photos.md](3-adding-photos.md).

## Assumptions

- A running Immich v4.0.1 behaves as its source reads: the isOwned filter, the members listed with each album, an answer for each photo added, and a photo count when an album is made. No running server was asked. If one of these differs, the change stays within AlbumReader and AlbumWriter (Immich client).
- The key's owner has at least one album of their own, so their ID can be found. If not, a shared album they may only view can be listed when another member may add to it. Choosing it fails with a clear message.
- The grid console is merged before this build starts. If the user wants this first, the design goes back to today's grid: GridToolbar in place of the console, a record of keys in place of a list, and a message that must be moved into sight.
