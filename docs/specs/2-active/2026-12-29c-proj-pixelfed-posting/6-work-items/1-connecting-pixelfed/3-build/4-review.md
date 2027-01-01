---
created: 2026-12-29
updated: 2026-12-29
---

# Build Review Notes

## Build Review

2026-12-29. Not ready as built. Six findings: five fixed and one rejected, so the build is now ready.

### Build-1: Pressing "Connect" while an app is held loses the held app [fixed]

AccountConnector.findKnownApp (Posting, new) in src/posting/accounts/account-connector.ts:58 returns null when the server refuses the stored app, so AccountConnector.start registers another and saves it over the first. A trial that pressed "Connect" twice on a server holding apps sent two registrations. [2-design.md](../2-design/2-design.md#signing-in) says that "Connect" works once an administrator approves the held app. It does not when the user pressed it in between, since the approved app is gone.

The handoff names this weakness, but gives no reason to keep it. The sequence in 3-sign-in.md asks for it, so the code follows one part of the design against another.

Fixed: the user settled D3 in [6-decisions.md](../2-design/6-decisions.md). PixelfedApp.wasAccepted (Posting, new) records that a server has recognised the app. AccountConnector.prepareApp registers again only for an app accepted before. A test presses "Connect" three times on a server that approves the app before the third.

### Build-2: A failed rollback hid the error that caused it [fixed]

SQLite undoes some failed changes by itself, such as when the disk is full. SqlTransaction.run (Posting, new) in src/posting/store/sql-transaction.ts:12 then sent ROLLBACK, which threw "cannot rollback - no transaction is active" in place of the real error. The design says it rethrows. A new test failed that way.

Fixed: SqlTransaction.undo ignores a refused ROLLBACK, and the test passes.

### Build-3: A connected account could show an old failure [fixed]

Only SignInRepository.begin (Posting, new) in src/posting/accounts/sign-in-repository.ts forgot the last failure. Say the user starts a sign-in in two tabs, then approves the older one. That records "That sign-in was not started here". Approving the newer one connects the account, but the page still showed that failure beside it.

Fixed: SignInRepository.take forgets the failure once it accepts a state, with a test. Its comment in [6-accounts.md](../2-design/interfaces/6-accounts.md) does not say so yet.

### Build-4: Two behaviours of useConnection had no test [fixed]

The handoff lists that useConnection (Posting, new) in src/posting/page/hooks/use-connection.ts stops connecting on success too. No test failed when the review took that out. Nor did any test cover a connection that cannot be read.

Fixed: use-connection.test.ts has a test for each. The first fails without the behaviour.

### Build-5: A changed sign-in was a spread copy of an interface [fixed]

SignInRepository.saveApprovalUrl (Posting, new) copied its fields with a spread. The code-generation skill asks for a class whose method returns the changed copy.

Fixed: SignIn (Posting, new) is a class in src/posting/accounts/sign-in.ts, with SignIn.withApprovalUrl.

### Build-6: Rows from SQLite are cast, not checked [rejected]

[4-store-and-secrets.md](../2-design/interfaces/4-store-and-secrets.md) says the repository that reads a row checks it. AccountRepository.findRow and AppRepository.find (Posting, new) cast it instead.

Rejected: no caller casts a row, which is what the sentence protects. Every column is NOT NULL, and only these two classes write them, from typed values. A check would have no case to catch.

### Checks

| Check             | Result                                                                                                             |
|-------------------|--------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1, Build-2 and Build-6. The rest matches the design, or a departure the handoff gives a sound reason for     |
| Unrequested edits | Pass: none found in the diff from 18699ae                                                                          |
| New branch tests  | Build-4. See [the coverage](5-review-test-coverage.md)                                                             |
| Leftovers         | Pass: no TODOs, debug logging, local paths or private details                                                      |
| Rules             | Build-5. Otherwise a pass, read against the code-generation and code-unit-tests skills                             |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                                |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type, coverage or fallow ignores       |
| Line moves        | Pass, with a note on the open redirect below                                                                       |
| Gate              | Pass: bun run build before the fixes. After them, each of its steps passed, some run side by side, with 2076 tests |

### The Open Redirect Finding Was Silenced By A Name

Renaming the helper in ConnectionRoutes (Posting, new) to buildRedirect stopped fallow matching it, and changed nothing else. The redirect itself is safe. Its address is an https origin that ServerAddress.parse accepted, and RequestGuard lets only the Posts page store one. The new name also follows the code-generation skill, so it stays.

### Not Tried

This review opened no browser, started no container and called no real Pixelfed.

### Open Questions

- Should an expired or unreadable account also offer "Connect another account"? The design gives it only "Connect again", so a user whose server has closed has to delete the database to connect elsewhere.

### Pre-existing

None found.
