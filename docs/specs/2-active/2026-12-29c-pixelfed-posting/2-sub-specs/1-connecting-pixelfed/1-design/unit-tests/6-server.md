---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Server

## Table of Contents

1. [PostingConfig](#postingconfig)
2. [PostingServer](#postingserver)
3. [PostingRoutes](#postingroutes)
4. [ConnectionRoutes](#connectionroutes)
5. [PostingServerFactory](#postingserverfactory)
6. [AccountStatusReader](#accountstatusreader)

## PostingConfig

### buildFromEnv

Test file: src/posting/server/tests/posting-config.test.ts

```text
POSTING_IMMICH_API_KEY absent or blank
  returns null
key present, in a container
  gives the reachable Immich address, the key and the bare Posts name
```

## PostingServer

### handle

Test file: src/posting/server/tests/posting-server.test.ts

```text
if the guard refuses: 403
if a route matches: its answer, logging a refusal or failure
else the file at the path, or 404
```

```text
Host is the culling page's
  answers 403 and logs the refusal
no route matches
  serves the page's file
  answers 404 when there is none
route throws
  BadRequest: answers 400 with its message
  PostingRefusal: answers 409 with its message
  ImmichError: answers 502, logging the status
  PixelfedError: answers 502 with its message, logging the status but not the message
  anything else: answers 500 with a general message, logging the error's name
callback path with a code in its query
  logs the path without the query
```

## PostingRoutes

### handle

Test file: src/posting/server/routes/tests/posting-routes.test.ts

```text
method and path match
  passes the captured groups to the route
method differs
  returns null
```

## ConnectionRoutes

### routes

Test file: src/posting/server/routes/tests/connection-routes.test.ts

```text
POST /api/sign-in
  answers 204 once the sign-in has started
  throws BadRequest when the body has no server text
GET /api/sign-in/approval
  redirects to the address to approve at
  redirects to / when no sign-in is under way
GET /pixelfed/callback
  redirects to / with 303 and logs the account's ID when connected
  redirects to / with 303 and logs nothing when not
GET /api/connection
  returns the view
```

## PostingServerFactory

### build

Test file: src/posting/wiring/tests/posting-server-factory.test.ts

```text
built on openEmptyDatabase
  creates the tables, and answers GET /api/connection with no account
```

## AccountStatusReader

### read

Test file: src/posting/accounts/tests/account-status-reader.test.ts

```text
no account
  gives null, with the last failure
expires in 15 days
  connected
expires in exactly 14 days
  expiring
expiry passed
  expired
token cannot be opened, though expiry passed too
  unreadable
```
