---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests

Every test runs in Vitest. None calls a real Immich or Pixelfed. Where a heading names a method, its test file is in the tests folder of that class's package.

- [2-pixelfed.md](2-pixelfed.md) - each new request, and what every answer to the final one becomes
- [3-deliveries.md](3-deliveries.md) - the states, and which moves between them are allowed
- [4-publishing.md](4-publishing.md) - the publisher, and a crash after each save
- [5-looking.md](5-looking.md) - the look for a lost post, and the log
- [6-server-and-page.md](6-server-and-page.md) - the routes, the start and the page

## Fakes

- fake-pixelfed-server.ts, new in src/posting/testUtils: `aFakePixelfedServer()` returns a fetchFn that keeps uploads and posts in memory. It refuses an upload already used, honours Idempotency-Key for an hour of its own clock, and lists posts by page. A test can make the next answer to a path fail, or get lost after the work is done.
- a-delivery.ts, new: aDelivery(fields), anAttempt(fields) and anUpload(fields).
- Every test but those of the page opens with `// @vitest-environment node`. Under happy-dom, the default, node:sqlite does not load, and a form loses its file's name.
- openTestDatabase and the builders of sub-specs 1 and 2.

The fake server's rules come from [4-pixelfed-facts.md](../../../../1-requirements/4-pixelfed-facts.md). The tests that count its posts are the proof that no path posts twice.
