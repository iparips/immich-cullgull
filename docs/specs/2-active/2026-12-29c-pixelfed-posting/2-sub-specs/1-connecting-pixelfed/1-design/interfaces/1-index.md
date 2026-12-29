---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces

What sub-spec 1 adds and changes, in build order. Every folder named is a package with an index.ts, except models folders. "Moved" means the body stays as it is.

- [2-shared.md](2-shared.md) - what moves out of culling, every construction site that changes, and the wiring that leaves src/main.ts
- [4-store-and-secrets.md](4-store-and-secrets.md) - the database, its first migration, and the encryption
- [5-pixelfed-client.md](5-pixelfed-client.md) - the requests to a Pixelfed server
- [6-accounts.md](6-accounts.md) - the sign-in, and what is kept about the account
- [3-server-and-page.md](3-server-and-page.md) - the routes, the wiring, the wire models and the page
