---
created: 2026-12-29
updated: 2027-01-02
---

# Unit Tests

Every test runs in Vitest. None calls a real Immich or Pixelfed. Where a heading names a method, its test file is in the tests folder of that class's package.

- [02-pixelfed.md](02-pixelfed.md) - each new request, and what every answer to the final one becomes
- [03-deliveries.md](03-deliveries.md) - the states, and which moves between them are allowed
- [04-publishing.md](04-publishing.md) - the publisher, and what the user confirmed
- [08-attempts-and-crashes.md](08-attempts-and-crashes.md) - one attempt, and a stop and a restart after each of its saves
- [05-looking.md](05-looking.md) - the look for a lost post, and the log
- [07-views.md](07-views.md) - sorting posts into Groups and the History, and what each shows
- [06-server.md](06-server.md) - the routes, the pictures and the start
- [10-with-ungrouped.md](10-with-ungrouped.md) - what a closed group refuses, and "Show published"
- [09-page.md](09-page.md) - the page, from its requests to what it shows

## Fakes

- fake-pixelfed-server.ts, new in src/posting/testUtils: `aFakePixelfedServer()` returns a fetchFn that keeps uploads and posts in memory. It refuses an upload already used, honours Idempotency-Key for an hour of its own clock, and lists posts by page. A test can make the next answer to a path fail, or get lost after the work is done.
- a-delivery.ts, new: aDelivery(fields), anAttempt(fields), anUpload(fields) and aPublishedDelivery(fields).
- Every test but those of the page opens with `// @vitest-environment node`. Under happy-dom, the default, node:sqlite does not load, and a form loses its file's name.
- openTestDatabase, aFoundGroup, aFoundPhoto, aPixelfedAccount, aKeyFile and aGroupView, which are there already.
- a-publishing-side.ts, new: `aPublishingSide(database, fetchFn, nowFn)` builds the real publisher and checker over one database, with an account saved, and a PreparedPhotoReader that gives fixed bytes, after running what the test gives it.
- happy-dom fires no cancel event on Escape, and may keep a history entry that a browser drops. So Escape in the dialog, and Back after a group moved to the History, are checked in the browser trial. Building it twice on one database is a restart.

The fake server's rules come from [2-pixelfed-facts.md](../../../../4-architecture/2-pixelfed-facts.md). The tests that count its posts are the proof that no path posts twice.
