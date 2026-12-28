---
created: 2026-12-28
updated: 2026-12-28
---

# Server Interfaces

In build order, all in the first commit.

## The Wire

```typescript
// src/wire/models/weekly-picks.ts, new
export interface WeeklyPick {
  name: string
  points: string[] // a few words each
  source: string | null // the publication or site
  address: string | null // a full web address
  photoIds: string[] // every screenshot of this thing
}
export interface Quote { text: string; author: string | null; source: string | null; address: string | null; photoIds: string[] }
/** Every screenshot sent is in exactly one of the four lists. */
export interface WeeklyPicks {
  picks: WeeklyPick[]
  quotes: Quote[]
  nothingFoundIds: string[]
  unusableIds: string[]
  /** False when repeats could not be checked. */
  isMerged: boolean
}
export type SentScreenshot = Pick<Photo, 'id' | 'isEdited'>
export interface WeeklyPicksRequest { screenshots: SentScreenshot[] }
```

## src/mistral, A New Package

index.ts exports JsonQuestion, MistralError, MistralRequestSender and MistralSettings.

```typescript
// mistral-settings.ts
export class MistralSettings { constructor(readonly apiKey: string, readonly model: string) {} }

// mistral-error.ts
export class MistralError extends Error {
  constructor(message: string, readonly status: number | null) {} // a null status means no answer came
}

// json-question.ts
export class JsonQuestion {
  /** content is text, or a data URL of an image. */
  constructor(readonly instructions: string, readonly content: { text: string } | { imageUrl: string }, readonly schemaName: string, readonly schema: object) {}
}

// mistral-answer.ts
export class MistralAnswer {
  /** Null when the answer was cut short or is not JSON. */
  static readJson(body: unknown): unknown {}
}

// mistral-request-sender.ts
const RETRY_WAITS_MS = [2_000, 8_000]
/** The only class holding the Mistral API key. */
export class MistralRequestSender {
  constructor(settings: MistralSettings, fetchFn: FetchFn) {}
  /** Null as from MistralAnswer.readJson. Throws MistralError when Mistral refuses or does not answer. */
  askForJson(question: JsonQuestion, signal: AbortSignal): Promise<unknown> {}
}
```

## src/server/weekly-picks, A New Folder

```typescript
// web-address.ts
export class WebAddress {
  /** Null when the text cannot be a whole web address. */
  static findFull(text: string): string | null {}
}

// screenshot-answer.ts
export type ScreenshotOutcome = { pick: WeeklyPick } | { quote: Quote } | 'nothing-found' | 'unusable'
export class ScreenshotAnswer {
  static readonly INSTRUCTIONS: string // in 3-reading-screenshots.md
  static readonly SCHEMA: object
  static check(answer: unknown, photoId: string): ScreenshotOutcome {}
}

// screenshot-reader.ts
export class ScreenshotReader {
  constructor(imageReader: ImageReader, sender: MistralRequestSender) {}
  read(screenshot: SentScreenshot, signal: AbortSignal): Promise<ScreenshotOutcome> {}
}

// merge-answer.ts
export interface Repeat { numbers: number[]; name: string; points: string[] }
export class MergeAnswer {
  static readonly INSTRUCTIONS: string // in 3-reading-screenshots.md
  static readonly SCHEMA: object
  /** Null when any part of the answer breaks a rule. */
  static check(answer: unknown, pickCount: number): Repeat[] | null {}
}

// pick-merger.ts
export class PickMerger {
  constructor(sender: MistralRequestSender) {}
  /** Asks nothing for fewer than two picks. */
  mergeRepeats(picks: WeeklyPick[], signal: AbortSignal): Promise<Pick<WeeklyPicks, 'picks' | 'isMerged'>> {}
}

// weekly-picks-reader.ts
const SCREENSHOTS_AT_ONCE = 4 // held by a ConcurrencyLimiter
export class WeeklyPicksReader {
  constructor(screenshotReader: ScreenshotReader, pickMerger: PickMerger) {}
  /** Stops every request under way at the first that fails. */
  read(screenshots: readonly SentScreenshot[], signal: AbortSignal): Promise<WeeklyPicks> {}
}
```

WeeklyPicksReader.read joins the caller's signal with one of its own through AbortSignal.any. It aborts its own inside the task that failed, since the limiter starts the next screenshot as soon as that task ends. It checks the signal before each screenshot starts.

Two small helpers sit beside their callers: JsonText.parse gives null for text that is not JSON, and SingleLineText.build trims a text and joins its white space.
