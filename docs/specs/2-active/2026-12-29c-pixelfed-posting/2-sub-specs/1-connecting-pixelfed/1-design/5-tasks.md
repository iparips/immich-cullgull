---
created: 2026-12-29
updated: 2026-12-29
---

# Tasks

Each commit leaves `bun run build` green on its own. Line numbers were read at commit 0cdc64a.

1. Move RequestGuard, Hosting and BadRequest to src/shared/server with their tests, and give RequestGuard its new constructor.
   - src/culling/server/request-guard.ts:1-17, hosting.ts:1-28, routes/bad-request.ts:1
   - src/culling/server/index.ts:15, 23 - the two exports that go
   - src/culling/server/server-config.ts:2 and page-server.ts:4 - imports
   - Every file in src/culling/server/routes that imports bad-request
   - src/main.ts:109 - the construction site
2. Add JsonClient (Shared, new), and have PageApi (Culling) use it.
   - src/culling/page-api/page-api.ts:118-133 - the three methods that move
3. Move the shared styles, and bundle to dist/culling.
   - src/culling/page/styles.css:1-54 and 65-85, src/culling/page/main.tsx:4-5, package.json:13, src/main.ts:111
4. Add CullingServerFactory and CullingServicesFactory (Culling wiring, new), which leaves src/main.ts to read settings and serve.
   - src/main.ts:44-105 and 107-113
5. Add store and secrets, PostingRefusal (Posting, new), and in src/posting/testUtils open-test-database.ts and a-key-file.ts. The workflow's Node version changes here.
6. Add the Pixelfed client, with src/posting/testUtils/fake-pixelfed.ts.
7. Add accounts, with src/posting/testUtils/a-pixelfed-account.ts.
8. Add Hosting.buildHost (Shared, new), the posting server, its routes and its wiring, then the page. src/main.ts serves both names. The build files, Makefile and compose.yaml change here.
9. Change the docs, as [4-container-and-docs.md](4-container-and-docs.md) words them.

fallow reports an index.ts that nothing imports, but accepts a class that only its test uses. So a package's index arrives in the commit that first imports it.

## Trying It Without Touching The User's Page

The user's container holds the names cullgull and cullgull:local, and ports 80 and 2285. Unit tests cover all but the container and src/main.ts, so try those in a copy outside the repo:

1. Copy the repo without .env, state and secrets. Change the image, container and project names, and publish only 127.0.0.1:2399:2285.
2. Write an .env with a made-up Immich address and keys.
3. Run `make start`. Check secrets/posting.key exists, then run it again and check the key is the same.
4. Send GET / with curl to port 2399, naming each Host in turn: posts.cullgull.localhost gives the Posts page, and cullgull.localhost the culling page. Any other gives 403.
5. Ask each name for the other's script file, and check for 404.
6. Delete the key file and run `make restart`. Both pages must still answer.
7. Take the posting key out of .env and restart. The Posts name must give 403.
8. Remove the container, its image and the copy.

Do not type a real server's address into the page. Connecting a real account is the user's own check.
