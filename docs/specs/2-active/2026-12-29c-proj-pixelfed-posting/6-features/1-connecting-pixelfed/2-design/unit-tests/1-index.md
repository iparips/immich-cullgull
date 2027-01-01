---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests

Every test runs in Vitest. None opens a port, or calls a real Immich or Pixelfed. Server tests open with `// @vitest-environment node`.

- [2-shared-and-culling.md](2-shared-and-culling.md) - the guard, the host name, the JSON client and culling's wiring
- [3-store-and-secrets.md](3-store-and-secrets.md) - transactions, migrations and the encryption
- [4-pixelfed-client.md](4-pixelfed-client.md) - each request, and what a refusal becomes
- [5-accounts.md](5-accounts.md) - the sign-in, and what is kept
- [6-server.md](6-server.md) - the settings, the routes, the wiring and the state of the account
- [7-page.md](7-page.md) - the page and its calls

## Fakes

All sit in src/posting/testUtils, which the coverage and size rules already treat as test code.

- open-test-database.ts: `openTestDatabase(): SqlDatabase` opens node:sqlite in memory and runs PostingSchema.migrate (Posting, new). Every test file that calls it opens with `// @vitest-environment node`, as the tests in src/culling/immich do. A scratch test showed that Vitest loads node:sqlite there, but not under happy-dom, the default here. It loads bun:sqlite under neither. openEmptyDatabase, in the same file, leaves out the migration.
- fake-pixelfed.ts: `aFakePixelfed()` returns a sender whose sendJson is a mock, as aFakeSender does for Immich.
- a-pixelfed-account.ts: `aPixelfedAccount(fields)` and `aServerLimits(fields)`.
- a-key-file.ts: `aKeyFile(): Promise<string>` writes a random key to a new temporary folder.

Existing cases move with their classes and stay as they are, but for RequestGuard's constructor.
