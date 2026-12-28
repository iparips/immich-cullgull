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

## Construction Sites

| Changed constructor            | Site                                          | Where the new argument comes from                |
|--------------------------------|-----------------------------------------------|--------------------------------------------------|
| ServerConfig                   | src/server/server-config.ts:17                | The two settings in the env                      |
| ApiRoutes, through ApiServices | src/main.ts:77                                | buildImageServices(sender, config.mistral) (new) |
| ApiRoutes, through ApiServices | src/server/routes/tests/api-routes.test.ts:47 | A WeeklyPicksReader whose read method is a mock  |

buildImageServices in main.ts returns the ImageReader and the weeklyPicksReader, and is spread into ApiServices in place of imageReader, as buildMoveServices is. It gets the reader from buildWeeklyPicksReader(settings, imageReader) (new).

buildWeeklyPicksReader in main.ts returns null for null settings. Otherwise it builds one MistralRequestSender with the global fetch, and gives it to ScreenshotReader and PickMerger. src/server/index.ts exports those two, WeeklyPicksReader and WEEKLY_PICKS_PATH.

The Bun.serve handler in main.ts takes Bun's server as a second argument, and calls timeout(request, 0) on it when the path is WEEKLY_PICKS_PATH.
