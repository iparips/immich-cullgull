---
created: 2026-12-27
updated: 2026-12-27
---

# Server Interfaces

The server, in src/server/:

```typescript
// server-config.ts
const PAGE_PORT = 2285
const DEFAULT_FULL_SIZE_MEMORY_GB = 1.6
class ServerConfig {
  constructor(readonly immichUrl: string, readonly apiKey: string, readonly fullSizePixelBudget: number) {}
  static buildFromEnv(env: Record<string, string | undefined>): ServerConfig {} // throws naming a missing setting, or a memory limit that is not a positive number
}

// request-guard.ts
class RequestGuard {
  constructor(port: number) {}
  findRefusalReason(request: Request): string | null {} // null means allowed
}

// looked-at-repository.ts
class LookedAtRepository {
  constructor(filePath: string) {}
  readAll(): Promise<Set<string>> {} // empty when the file does not exist yet
  add(photoIds: string[]): Promise<void> {}
}

// trash-refusal.ts
class TrashRefusal extends Error {}

// rest-trasher.ts
const TRASH_BATCH_SIZE = 500
class RestTrasher {
  constructor(assetTrasher: AssetTrasher, albumReader: AlbumReader, pickRepository: PickRepository) {}
  trash(albumId: string, request: TrashRequest): Promise<TrashOutcome> {} // throws TrashRefusal
}

// static-files.ts
class StaticFiles {
  constructor(folder: string) {}
  read(path: string): Promise<Response | null> {} // null when there is no such file in the folder
}

// api-routes.ts
interface ApiServices {
  albumReader: AlbumReader
  pickRepository: PickRepository
  assetTrasher: AssetTrasher
  imageReader: ImageReader
  lookedAtRepository: LookedAtRepository
  restTrasher: RestTrasher
  fullSizePixelBudget: number
}
class ApiRoutes {
  constructor(services: ApiServices) {}
  handle(request: Request): Promise<Response | null> {} // null when no route matches
}

// page-server.ts
type Logger = Pick<Console, 'info' | 'warn' | 'error'>
class PageServer {
  constructor(guard: RequestGuard, routes: ApiRoutes, files: StaticFiles, logger: Logger) {}
  handle(request: Request): Promise<Response> {}
}
```

The entry point, src/main.ts, is the only file that constructs these. It passes the global fetch, state/looked-at.txt and the dist folder, then calls Bun.serve with hostname 127.0.0.1, PAGE_PORT and PageServer.handle.
