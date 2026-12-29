---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Shared and Culling

## RequestGuard

### constructor and findRefusalReason

Test file: src/shared/server/tests/request-guard.test.ts, moved. The existing cases pass their hosts and "the culling page". One case is new:

```text
guard built for another page
  names that page in both refusals
```

## Hosting

### buildHost

Test file: src/shared/server/tests/hosting.test.ts, moved.

```text
in a container
  gives the name alone
outside a container
  gives the name and the port
```

## JsonClient

### readJson, postJson and send

Test file: src/shared/page-client/tests/json-client.test.ts

```text
readJson
  returns the answer's JSON, passing the signal on
postJson
  sends the body as JSON by POST
the server refuses
  throws its message
```

PageApi's own tests stay, and now cover the same lines through JsonClient.

## CullingServerFactory

### build

Test file: src/culling/wiring/tests/culling-server-factory.test.ts. It runs with fetch stubbed.

```text
request to the culling page's own host for /api/albums
  answers with the albums the stubbed Immich returned
request for posts.cullgull.localhost in a container
  answers 403
```

CullingServicesFactory.build is covered through it.
