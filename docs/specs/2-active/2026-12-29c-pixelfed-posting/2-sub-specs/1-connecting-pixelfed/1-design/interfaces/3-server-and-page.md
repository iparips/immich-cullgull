---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces: Posting Server and Page

## Server

src/posting/server/posting-config.ts reads the settings.

```typescript
export class PostingConfig {
  constructor(readonly immichUrl: string, readonly immichApiKey: string, readonly host: string) {}
  /** Null when POSTING_IMMICH_API_KEY is absent or blank. */
  static buildFromEnv(env: Env, port: number): PostingConfig | null {}
}
```

src/posting/server/posting-server.ts guards, routes, serves files, turns errors into answers and logs. ImmichError and PixelfedError (Posting, new) answer 502, PostingRefusal (Posting, new) 409, BadRequest 400, and anything else 500.

```typescript
export class PostingServer {
  constructor(
    private readonly guard: RequestGuard,
    private readonly routes: PostingRoutes,
    private readonly files: StaticFiles,
    private readonly logger: Logger,
  ) {}
  handle(request: Request): Promise<Response> {}
}
/** A request the Posts page may make, but not now. */
export class PostingRefusal extends Error {} // src/posting/models/posting-refusal.ts, since every package throws it
```

src/posting/server/routes/, where params are the path's captured groups.

```typescript
export interface PostingRoute { // posting-route.ts
  method: string
  path: RegExp
  answerFn: (request: Request, params: readonly string[]) => Promise<Response>
}
export class PostingRoutes { // posting-routes.ts
  constructor(routes: readonly PostingRoute[]) {}
  /** Null when no route matches. */
  handle(request: Request): Promise<Response | null> {}
}
export class ConnectionRoutes { // connection-routes.ts
  constructor(
    connector: AccountConnector,
    statusReader: AccountStatusReader,
    signIns: SignInRepository,
    logger: Logger,
  ) {}
  readonly routes: readonly PostingRoute[]
}
```

| Route                     | Body or query      | Answer                                                          |
|---------------------------|--------------------|-----------------------------------------------------------------|
| GET /api/connection       | None               | ConnectionView                                                  |
| POST /api/sign-in         | { server }         | 204, once AccountConnector.start is done                        |
| GET /api/sign-in/approval | None               | 303 to SignInRepository.getApprovalUrl, or to / when it is null |
| GET /pixelfed/callback    | code, state, error | 303 to /                                                        |

src/posting/wiring/posting-server-factory.ts builds it all.

```typescript
export interface PostingParts {
  config: PostingConfig
  database: SqlDatabase
  repoRoot: string
  fetchFn: FetchFn
  logger: Logger
}
export class PostingServerFactory {
  /** Runs PostingSchema.migrate first. */
  static build(parts: PostingParts): PostingServer {}
}
```

src/main.ts alone imports bun:sqlite. It makes state/posting, opens the database there and passes it in. Under Vitest, which runs in Node, that import fails, and main.ts has no test.

## Wire And Page

src/posting/wire/models/connection-view.ts

```typescript
export type AccountState = 'connected' | 'expiring' | 'expired' | 'unreadable'
export interface ConnectionView {
  /** server is a host, such as pixelfed.example. expiresAt is an ISO time. */
  account: { username: string; server: string; expiresAt: string; state: AccountState } | null
  /** Why the last sign-in failed. */
  signInFailure: string | null
}
```

src/posting/page-api/posts-api.ts, and src/posting/page/ with index.html, main.tsx, styles.css, hooks/use-connection.ts, views/app.tsx and views/connection-panel.tsx.

```typescript
export class PostsApi {
  constructor(client: JsonClient) {}
  readConnection(): Promise<ConnectionView> {}
  startSignIn(server: string): Promise<void> {}
}
export interface Connection {
  view: ConnectionView | null
  failure: string | null
  isConnecting: boolean
  connect: (server: string) => void
}
export function useConnection(api: PostsApi, onApprove: () => void): Connection {}
export function ConnectionPanel(props: { connection: Connection }): ReactNode {}
export function App(props: { api: PostsApi; onApprove: () => void }): ReactNode {}
```

onApprove is `() => window.location.assign('/api/sign-in/approval')` in main.tsx, so that tests need no navigation. The server then redirects to Pixelfed. Going there from the page would fail the build: `fallow security` refuses any address that is not written in the code, and a trial showed it accepts this one.
