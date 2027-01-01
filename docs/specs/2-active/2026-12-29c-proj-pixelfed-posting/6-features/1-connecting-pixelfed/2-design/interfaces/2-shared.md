---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces: Shared and Culling

## Shared

src/shared/server/request-guard.ts, moved, with a changed constructor. The messages become `This address is not ${pageName}.` and `Only ${pageName} itself may make changes.`

```typescript
export class RequestGuard {
  constructor(ownHosts: readonly string[], pageName: string) {} // was (port, extraHosts)
  findRefusalReason(request: Request): string | null {} // unchanged
}
```

| Construction site                                                                          | New arguments                                                                           |
|--------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| src/main.ts:109, which moves into CullingServerFactory                                     | localhost and 127.0.0.1 with PAGE_PORT, then hosting.extraHosts, and "the culling page" |
| page-server.test.ts:18, page-server-album-changes.test.ts:25, page-server-crops.test.ts:22 | ['localhost:2285'], 'the culling page'                                                  |
| request-guard.test.ts:6 and :30, which moves with the class                                | The hosts each case names, and "the culling page"                                       |
| PostingServerFactory (Posting, new)                                                        | [the Posts page's name], 'the Posts page'                                               |

src/shared/server/hosting.ts, moved with its Env type.

```typescript
export class Hosting {
  /** The Host header a browser sends for this name: bare in a container, where Docker publishes port 80. */
  buildHost(name: string, port: number): string {} // new
}
```

src/shared/server/bad-request.ts, moved. src/shared/server/index.ts exports all four names.

src/shared/page-client/json-client.ts, for code that runs in the browser. PageApi (Culling) keeps its public methods and constructor, and builds one from its fetchFn.

```typescript
export class JsonClient {
  constructor(private readonly fetchFn: FetchFn) {}
  readJson<T>(path: string, signal?: AbortSignal): Promise<T> {}
  postJson<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {}
  /** Throws with the server's message when it refuses. */
  send(path: string, init: RequestInit): Promise<Response> {}
}
```

src/shared/base.css takes lines 1 to 54 and 65 to 85 of src/culling/page/styles.css, from :root to the hover rule of button.link. Lines 55 to 63 stay: they colour the cull and favourite buttons, which is culling's business. They still win over the general pressed button, since they name one attribute more. Both main.tsx files import it before their own styles. It sits beside the packages, since the import rule lets only an index out of one.

## Culling Wiring

src/culling/wiring/culling-server-factory.ts takes over what src/main.ts builds, whose 114 lines of code leave no room under the limit of 120. The functions move as private static methods. A class would pass 120 lines, so the four that build services for marks, moves, album adds and images go to culling-services-factory.ts.

```typescript
export class CullingServerFactory {
  static build(config: ServerConfig, hosting: Hosting, repoRoot: string, logger: Logger): PageServer {}
}
export class CullingServicesFactory {
  static build(sender: ImmichRequestSender, config: ServerConfig, repoRoot: string): ApiServices {}
}
```

src/culling/server/index.ts also exports the ApiServices type.
