---
created: 2026-12-27
updated: 2026-12-27
---

# Interfaces

Every type the page and its server introduce, in build order. Each folder under src is a package entered through its index.ts, except src/wire/models, whose shapes are imported by path. src/testUtils has no index either.

- [2-shared-and-immich.md](2-shared-and-immich.md) - src/wire, src/concurrency and src/immich
- [3-server.md](3-server.md) - src/server and src/main.ts
- [4-culling.md](4-culling.md) - src/culling and src/page-api
- [5-compare.md](5-compare.md) - src/compare
- [6-page.md](6-page.md) - src/page: components, hooks and keyboard shortcuts

Browser code imports only wire, concurrency, culling, compare and page-api, so no server code or key reaches the built page.
