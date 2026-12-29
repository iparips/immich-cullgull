---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces

Line numbers are at commit e09179c.

## New: Where The Server Runs

src/culling/server/hosting.ts holds what differs between the computer and a container. src/culling/server/index.ts:15 exports the class, above MarkRepository.

```typescript
// Moved from server-config.ts, which now imports it from here.
export type Env = Record<string, string | undefined>

/** Where the server runs. In a container, localhost is the container and not the computer. */
export class Hosting {
  private constructor(
    readonly listenAddress: string,
    /** Names the page answers to besides localhost and 127.0.0.1. */
    readonly extraHosts: readonly string[],
    /** Null where localhost already means the computer. */
    private readonly computerName: string | null,
  ) {}

  /** In a container when CULLGULL_IN_CONTAINER is 1, which only the Dockerfile sets. */
  static buildFromEnv(env: Env): Hosting {}

  /** In a container, an address naming the computer as localhost comes back under the name that reaches it. */
  getReachableUrl(url: string): string {}
}
```

| Built by Hosting.buildFromEnv | listenAddress | extraHosts         | computerName         |
|-------------------------------|---------------|--------------------|----------------------|
| Variable absent               | 127.0.0.1     | Empty              | null                 |
| Variable is 1                 | 0.0.0.0       | cullgull.localhost | host.docker.internal |

### Swap The Name In The Text, Without Parsing The Address

Hosting.getReachableUrl (Server, new) replaces the match of this expression, keeping the scheme it captures:

```typescript
/^(https?:\/\/)(?:localhost|127\.0\.0\.1|\[::1\])(?=[:/]|$)/i
```

- `new URL` would throw on a malformed address, which today reaches the user as "Could not reach Immich". It would also add a trailing slash.
- The lookahead keeps a name such as localhost.example.com as written.

## Changed: The Settings

```typescript
// src/culling/server/server-config.ts
export class ServerConfig {
  static buildFromEnv(env: Env): ServerConfig {} // immichUrl goes through Hosting.getReachableUrl
}
```

- ServerConfig.buildFromEnv (Server) builds its own Hosting (Server, new) from the same env, so its signature and callers stay as they are.
- Hosting (Server, new) does not become a field of ServerConfig (Server). Its constructor already takes four parameters, the most ESLint allows.
- ServerConfig.readRequired (Server) still runs first, so a missing address gives the same message.

## Changed: The Website Check

```typescript
// src/culling/server/request-guard.ts
export class RequestGuard {
  constructor(port: number, extraHosts: readonly string[] = []) {} // gains extraHosts
}
```

Each extra host joins RequestGuard.ownHosts (Server) exactly as given, with no port. On port 80 a browser sends none, in Host or in Origin. RequestGuard.findRefusalReason (Server) does not change, so a change to a photo still needs the Origin to match the Host.

| Construction site                                             | New argument            |
|---------------------------------------------------------------|-------------------------|
| src/main.ts:107                                               | hosting.extraHosts      |
| src/culling/server/tests/request-guard.test.ts:6              | None, takes the default |
| src/culling/server/tests/page-server.test.ts:18               | None, takes the default |
| src/culling/server/tests/page-server-album-changes.test.ts:25 | None, takes the default |
| src/culling/server/tests/page-server-crops.test.ts:22         | None, takes the default |

In the container, http://localhost with no port and http://cullgull.localhost:2285 are both refused. The requirements name neither.

## Changed: Startup

src/main.ts gains one line after `const config = readConfig()`, and uses it twice:

```typescript
const hosting = Hosting.buildFromEnv(process.env)
// new RequestGuard(PAGE_PORT, hosting.extraHosts)
// Bun.serve({ hostname: hosting.listenAddress, ... })
```

The port stays 2285 in both places. dist and state are found beside src, which is /app in the image, so REPO_ROOT needs no change.
