---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces: Store and Secrets

## Store

src/posting/store/. Rows read from SQLite are checked by the repository that reads them, never cast by its callers.

```typescript
export type SqlValue = string | number | null // sql-database.ts
export interface SqlStatement {
  all(...values: SqlValue[]): unknown[]
  /** null under bun:sqlite and undefined under node:sqlite when there is no row. */
  get(...values: SqlValue[]): unknown
  run(...values: SqlValue[]): unknown
}
/** What bun:sqlite and node:sqlite share, so that tests run the real SQL in Node. */
export interface SqlDatabase {
  exec(sql: string): unknown
  prepare(sql: string): SqlStatement
}
export class SqlTransaction { // sql-transaction.ts
  /** BEGIN IMMEDIATE, then COMMIT, or ROLLBACK and rethrow. */
  static run<T>(database: SqlDatabase, changeFn: () => T): T {}
}
export class PostingSchema { // posting-schema.ts
  /**
   * Sets the journal and sync modes, then runs each migration that PRAGMA user_version has not counted.
   * A migration is a list of statements, each given to exec by itself.
   */
  static migrate(database: SqlDatabase): void {}
}
```

Both databases satisfy SqlDatabase (Posting, new) as they are, checked with the type checker. Migration 1 is:

```sql
CREATE TABLE app (
  server TEXT PRIMARY KEY, client_id TEXT NOT NULL, sealed_secret TEXT NOT NULL
);
CREATE TABLE account (
  platform TEXT PRIMARY KEY, server TEXT NOT NULL, account_id TEXT NOT NULL,
  username TEXT NOT NULL, sealed_token TEXT NOT NULL, expires_at TEXT NOT NULL,
  max_characters INTEGER NOT NULL, max_photos INTEGER NOT NULL,
  max_photo_bytes INTEGER NOT NULL, max_alt_characters INTEGER NOT NULL
);
```

platform is always "pixelfed" for now, so that Instagram can add a row. A server is stored as an origin, such as https://pixelfed.example.

## Secrets

src/posting/secrets/token-cipher.ts. The key file holds 32 bytes in base64. It is read on each call, so a restored file works at once.

```typescript
export class TokenCipher {
  constructor(private readonly keyFilePath: string) {}
  /** Throws PostingRefusal when the key file is missing or is not 32 bytes. */
  requireKey(): Promise<void> {}
  /** Throws as requireKey does. */
  seal(text: string, purpose: string): Promise<string> {}
  /** Null when the key is missing, is another key, or the purpose differs. */
  open(sealed: string, purpose: string): Promise<string | null> {}
}
```

A sealed value is "v1", the 12-byte nonce, the 16-byte tag and the data, in base64url and joined by dots. The purpose is authenticated with it: "app-secret {server}" or "access-token {server}".
