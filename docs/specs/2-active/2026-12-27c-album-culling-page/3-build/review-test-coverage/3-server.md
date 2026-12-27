---
created: 2026-12-27
updated: 2026-12-27
---

# Server Coverage

[y] covered directly, [n] not covered, [i] incidental. All tests here are unit tests, two of them on a real temporary folder.

## ServerConfig And RequestGuard

### buildFromEnv

```text
buildFromEnv(env)
  [y] address or key missing or blank -> throw, naming it
  [y] no memory limit -> 400 megapixels
  [y] a limit -> the pixels it holds
  [y] not a positive number -> throw
```

- server-config.test.ts

### findRefusalReason

```text
findRefusalReason(request)
  [n] no Host header -> refuse
  [y] another Host -> refuse
  [y] GET -> allow
  [y] own Origin -> allow
  [y] other or no Origin -> refuse
```

- request-guard.test.ts

Gaps: no Host header, which HTTP does not allow, takes the same path as a wrong one.

## LookedAtRepository And StaticFiles

### readAll, add, read

```text
readAll()
  [y] no file -> empty
  [y] unreadable -> throw
  [y] repeats and blank lines dropped
add(photoIds)
  [y] none -> nothing written
  [y] first use -> folder and file made
  [y] later -> appended
read(path)
  [y] / -> index.html
  [y] outside the folder -> null
  [y] missing -> null
  [y] known or unknown type -> content type
```

- looked-at-repository.test.ts and static-files.test.ts

## RestTrasher

### trash

```text
trash(albumId, request)
  [y] trash off -> refuse
  [y] no keeper still picked -> refuse
  [y] photo picked since -> left out, reported kept
  [y] over 500 -> batches in turn
  [y] batch fails -> stop, album says what moved
  [y] album unreadable too -> finished batches only
```

- rest-trasher.test.ts: one test per branch

## ApiRoutes

### handle

```text
handle(request)
  [y] no route -> null
  [y] each of the eight routes
  [y] bad ID or body -> 400, nothing called
  [y] any other error -> passed on
  image:
    [y] only type and cache headers kept
    [y] edited flag and abort signal passed on
```

- api-routes.test.ts

Gaps: none that a request can reach.

## PageServer

### handle

```text
handle(request)
  [y] guard refuses -> 403
  [y] route, else file, else 404
  [y] trash answered -> log counts, as an error when it stopped
  [y] trash malformed -> no counts logged
  [y] aborted -> no log
  [y] TrashRefusal -> 409
  [y] ImmichError -> 502
  [y] other -> 500, details logged only
```

- page-server.test.ts: one test per branch
