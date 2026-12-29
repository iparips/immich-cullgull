---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests

Every test runs in Vitest with no server and no Docker. Existing cases stay as they are.

src/main.ts has no test and is left out of coverage. The checks in [8-tasks.md](8-tasks.md#trying-it-without-touching-the-users-page) cover its two changed lines.

## Hosting

Test file: src/culling/server/tests/hosting.test.ts, new. It opens with `// @vitest-environment node`, like those beside it.

### Hosting.buildFromEnv

```text
if CULLGULL_IN_CONTAINER is 1: 0.0.0.0, cullgull.localhost, host.docker.internal
else:                          127.0.0.1, no extra host, no other name
```

```text
variable absent
  listens on 127.0.0.1, with no extra host
variable is 1
  listens on 0.0.0.0, with cullgull.localhost as the one extra host
```

### Hosting.getReachableUrl

```text
if localhost already means the computer: return url
replace the host with host.docker.internal when it names the computer itself
```

```text
outside a container
  gives http://localhost:2283 back as written
in a container
  each name of the computer becomes host.docker.internal, keeping scheme, port and path
    http://localhost:2283
    https://LOCALHOST/photos/
    http://127.0.0.1:2283
    http://[::1]:2283
    http://localhost
  any other address comes back as written
    http://localhost.example.com
    http://immich.test/localhost
    http://192.0.2.1:2283
```

The addresses are rows of two `it.each` tables. Each covers its own part of the expression.

## ServerConfig

### ServerConfig.buildFromEnv

Test file: src/culling/server/tests/server-config.test.ts

```text
immichUrl = Hosting.buildFromEnv(env).getReachableUrl(required IMMICH_SERVER_URL)
```

```text
CULLGULL_IN_CONTAINER is 1 and the address names localhost
  gives immichUrl naming host.docker.internal
```

One case is enough: it shows the address goes through Hosting (Server, new), whose own tests hold the rest. Existing cases cover the address as written and the missing setting.

## RequestGuard

### RequestGuard.constructor

Test file: src/culling/server/tests/request-guard.test.ts

```text
ownHosts = localhost:port, 127.0.0.1:port, then each extra host as given
```

```text
built with cullgull.localhost as an extra host
  allows a PUT whose Host and Origin both name it with no port
```

The case sits under the existing RequestGuard.findRefusalReason (Server) heading, since that is where the new name shows. It builds its own guard, because the file's shared one stands for `bun run dev`. A PUT checks both the Host and the Origin.
