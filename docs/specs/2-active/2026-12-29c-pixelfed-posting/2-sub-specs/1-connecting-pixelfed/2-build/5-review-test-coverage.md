---
created: 2026-12-29
updated: 2026-12-29
---

# Build Test Coverage: Connecting Pixelfed

Coverage is strong: every scenario in the test plan has a test, and every line outside the entry points runs. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Main["main.ts [Entry]<br/>Responsibility: send each Host to its own server"]
    Culling["CullingServerFactory, CullingServicesFactory [Culling, new]<br/>Responsibility: build the culling server"]
    Factory["PostingServerFactory [Posting, new]<br/>Responsibility: migrate the database and build the Posts server"]
    Server["PostingServer, PostingRoutes, ConnectionRoutes [Posting, new]<br/>Responsibility: guard, route, answer and log"]
    Guard["RequestGuard, Hosting.buildHost [Shared]<br/>Responsibility: know a page's own names"]
    Connector["AccountConnector, AccountStatusReader [Posting, new]<br/>Responsibility: run the sign-in and judge the account's state"]
    Repos["AppRepository, AccountRepository, SignInRepository [Posting, new]<br/>Responsibility: keep the app, the account and the sign-in"]
    Store["PostingSchema, SqlTransaction, TokenCipher [Posting, new]<br/>Responsibility: make the tables and seal the tokens"]
    Client["AppRegistrar, SignInClient, AccountReader, LimitsReader [Posting, new]<br/>Responsibility: make each request to Pixelfed"]
    Sender["PixelfedRequestSender, PixelfedRefusal [Posting, new]<br/>Responsibility: send a request and explain a failure"]
    Page["App, ConnectionPanel, useConnection, PostsApi [Posting, new]<br/>Responsibility: show the account and start a sign-in"]
    Json["JsonClient [Shared, new]<br/>Responsibility: call the page's own server"]

    Main --> Culling
    Main --> Factory
    Main --> Server
    Culling --> Guard
    Factory --> Server
    Factory --> Store
    Server --> Guard
    Server --> Connector
    Connector --> Repos
    Connector --> Client
    Repos --> Store
    Client --> Sender
    Page --> Json
    Json --> Server
```

Arrows: uses-relationship (client to supplier).

## Shared, Culling, Store And Secrets

### RequestGuard.findRefusalReason, Hosting.buildHost, JsonClient and CullingServerFactory.build

```text
[y] another Host, or a change from another Origin -> refused, naming the page
[y] in a container -> the bare name, else the name and port
[y] read, post, a refusal's message, and the culling host alone answered
[n] a request with no Host header
```

- request-guard.test.ts, hosting.test.ts, json-client.test.ts and culling-server-factory.test.ts

Gaps: a missing Host takes the same path as a wrong one, and was there before this build.

### PostingSchema.migrate, SqlTransaction.run and TokenCipher

```text
[y] empty, migrated before, and failing half-way
[y] a change succeeds, throws, or was already undone by SQLite
[y] opens what it sealed, for that purpose and key only
[y] key missing, or of the wrong length -> seal refuses; missing -> requireKey refuses, open gives null
[n] key of the wrong length -> open gives null
```

- posting-schema.test.ts, sql-transaction.test.ts and token-cipher.test.ts

Gaps: a damaged key makes the account unreadable, as a missing one does. Only the missing one is tested.

## Pixelfed Client And Accounts

### PixelfedRequestSender.sendJson, ServerAddress.parse and the four readers

```text
[y] token, body, form, time limit, redirect, error_description, message, a sentence in error, HTML, over 200 characters
[n] a refusal whose JSON is a bare word or number
[y] each address form, and an app known, refused, unreachable or failing
[y] an answer missing a field -> PixelfedError
[n] an instance answer with no configuration at all
```

- the six files in src/posting/pixelfed/tests

Gaps: both [n] lines end in "did not answer as a Pixelfed server does", which other tests reach.

### AccountConnector, the repositories and AccountStatusReader

```text
[y] start: bad address, missing key, app known, absent or refused, new app refused
[y] finish: unknown state, denied, accepted, refused, unreachable, key gone, app gone
[n] finish: no state in the query at all
[y] save, find, replace, a replaced key, all four states, and no account
[y] a sign-in taken once, within 10 minutes, forgetting the last failure
```

- the six test files in src/posting/accounts/tests

Gaps: an absent state is read as an empty one, which no sign-in has. No test presses "Connect" twice on a held app, which waits for D3.

## Server And Page

### PostingServer.handle, PostingRoutes.handle, ConnectionRoutes, PostingConfig and the page

```text
[y] refused, routed, file, 404, and each kind of error, logged without its query
[y] each route, and both redirects
[y] key absent or blank -> no Posts page; each state's line and button, a failure, and Cancel
[y] connecting starts, stops and fails, and the connection cannot be read
[n] main.ts: Host to server, and culling alone when the Posts page fails
```

- the test files in src/posting/server, wiring, page and page-api

Gaps: main.ts imports bun:sqlite, so Vitest cannot load it. The builder's container trial covered both of its branches.
