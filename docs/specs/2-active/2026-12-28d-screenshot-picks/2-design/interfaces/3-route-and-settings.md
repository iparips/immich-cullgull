---
created: 2026-12-28
updated: 2026-12-28
---

# Route And Settings Interfaces

In the first commit, with [2-server.md](2-server.md).

```typescript
// src/server/routes/weekly-picks-routes.ts
export const WEEKLY_PICKS_PATH = '/api/weekly-picks'
/** Reading screenshots into picks. */
export class WeeklyPicksRoutes { // new, joined to the others in the constructor of ApiRoutes
  readonly routes: readonly Route[] // POST WEEKLY_PICKS_PATH
  constructor(services: ApiServices) {}
}

// src/server/routes/route.ts
export interface ApiServices {
  /** Null without a Mistral API key. */
  weeklyPicksReader: WeeklyPicksReader | null // new
}

// src/server/server-config.ts
export class ServerConfig {
  constructor(
    readonly immichUrl: string,
    readonly apiKey: string,
    readonly fullSizePixelBudget: number,
    readonly mistral: MistralSettings | null, // new, null without a key
  ) {}
}
const DEFAULT_MISTRAL_MODEL = 'deepseek-v4-1-flash-1214'

// src/server/page-server.ts
export class PageServer {
  private logPicks(answer: Response): Promise<void> {} // new, beside logMove
}
```

- WeeklyPicksRoutes checks every ID with RequestIds.check, and takes isEdited as true only when it is true. A body with no list of screenshots is a BadRequest.
- Without a key it throws BadRequest: "MISTRAL_API_KEY is missing. Add it to .env, then start the page again."
- PageServer.answerError answers a MistralError with 502 and its message, as it does an ImmichError.
- A blank MISTRAL_API_KEY counts as missing, and a blank MISTRAL_MODEL as the default.

## Deleting Photos By Choice

In the third commit.

```typescript
// src/server/moves/photo-mover.ts
export class PhotoMover {
  /** Keeps those picked or marked to archive since the page read them. */
  trash(albumId: string, photoIds: string[]): Promise<MoveOutcome> {} // new
}
```

- AlbumRoutes gains POST /api/albums/:id/trash, with photoIds as its body. It checks the IDs as AlbumRoutes.archive does.
- MOVE_PATH in page-server.ts takes trash as well, so the move is logged like the others.

## Construction Sites

| Changed constructor            | Site                                          | Where the new argument comes from                         |
|--------------------------------|-----------------------------------------------|-----------------------------------------------------------|
| ServerConfig                   | src/server/server-config.ts:17                | The two settings in the env                               |
| ApiRoutes, through ApiServices | src/main.ts:72                                | buildWeeklyPicksReader(config.mistral, imageReader) (new) |
| ApiRoutes, through ApiServices | src/server/routes/tests/api-routes.test.ts:47 | A WeeklyPicksReader whose read method is a mock           |

buildWeeklyPicksReader in main.ts returns null for null settings. Otherwise it builds one MistralRequestSender with the global fetch, and gives it to ScreenshotReader and PickMerger. src/server/index.ts exports those two, WeeklyPicksReader and WEEKLY_PICKS_PATH.

main.ts builds the ImageReader once, for this and for ApiServices. Its Bun.serve handler takes Bun's server as a second argument, and calls timeout(request, 0) on it when the path is WEEKLY_PICKS_PATH.
