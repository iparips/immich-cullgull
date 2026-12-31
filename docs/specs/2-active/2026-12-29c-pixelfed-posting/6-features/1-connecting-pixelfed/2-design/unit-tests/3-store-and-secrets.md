---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Store and Secrets

## SqlTransaction

### run

Test file: src/posting/store/tests/sql-transaction.test.ts

```text
change succeeds
  keeps its writes and returns its value
change throws after a write
  undoes the write and throws the same error
```

## PostingSchema

### migrate

Test file: src/posting/store/tests/posting-schema.test.ts

```text
version = PRAGMA user_version
run each later migration in a transaction, raising user_version with it
```

```text
empty database
  creates the tables and sets user_version to the number of migrations
migrated database holding an account
  keeps the account
migration that fails half-way
  leaves user_version and the tables as they were
```

The first case uses openEmptyDatabase. The last wraps one so that exec throws on the second CREATE TABLE, and then reads the real database beneath.

## TokenCipher

### seal, open and requireKey

Test file: src/posting/secrets/tests/token-cipher.test.ts

```text
key file present
  opens what it sealed, for the same purpose
  seals the same text differently each time
  returns null for another purpose
  returns null for a changed character
  returns null under another key
  returns null for text that was never sealed
key file missing
  seal and requireKey throw PostingRefusal naming make start
  open returns null
key file of the wrong length
  seal throws PostingRefusal
```
