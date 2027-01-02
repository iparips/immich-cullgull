---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Suggestions

New in src/posting/suggestions. [3-keeping-text.md](../3-keeping-text.md) says what each state and origin means.

```typescript
/** The photo's ID in Immich, or null for the caption. */
export type TextKey = string | null // models/suggestion.ts, like the next three
export type TextOrigin = 'untouched' | 'suggested' | 'reviewed' | 'typed'
export interface TextState {
  readonly key: TextKey
  readonly origin: TextOrigin
  readonly isAwaited: boolean
  readonly canUndo: boolean
  /** What Mistral wrote last, whatever became of it. */
  readonly lastSuggestion: string | null
}
/** An interface, since ESLint allows a constructor four parameters. */
export interface Suggestion {
  readonly postId: number
  /** Never opened, and nothing asked. Its texts can be typed all the same. */
  readonly isNew: boolean
  readonly runId: number
  readonly state: 'idle' | 'writing' | 'failed'
  /** Only while failed. */
  readonly failure: string | null
  readonly hasWritten: boolean
  readonly isToReview: boolean
  readonly texts: readonly TextState[]
}
export class SuggestionRun { // models/suggestion-run.ts
  constructor(readonly postId: number, readonly runId: number) {}
}
export class SuggestionRepository { // suggestion-repository.ts
  constructor(database: SqlDatabase) {}
  /** Null for a new post with no text typed. */
  find(postId: number): Suggestion | null {}
  listSuggestions(): Suggestion[] {}
  /** Keeps those without a row as untouched, and the post as no longer new. */
  markSeen(postId: number, keys: readonly TextKey[]): void {}
  /** Adds to what a run, or "Try again", writes. */
  addAwaited(postId: number, keys: readonly TextKey[]): void {}
  /** Starts a run for those texts alone. What undo would bring back goes. */
  begin(postId: number, keys: readonly TextKey[]): SuggestionRun {}
  /** Starts a run for what is still awaited, and keeps what undo would bring back. */
  beginAgain(postId: number): SuggestionRun {}
  /** Nothing is awaited any more. Does nothing for a run that is not the post's last. */
  finish(run: SuggestionRun): void {}
  /** Keeps what is awaited. Does nothing for a run that is not the post's last. */
  fail(run: SuggestionRun, failure: string): void {}
  /** For each post a stop left writing. Returns how many there were. */
  failInterrupted(failure: string): number {}
}
export class TextRepository { // text-repository.ts
  constructor(database: SqlDatabase, posts: PostRepository) {}
  /** Throws PostingRefusal as PostRepository.saveCaption and saveAltText do. */
  saveTyped(postId: number, key: TextKey, text: string): void {}
  /** As saveTyped, but blank text over a suggestion counts as untouched. */
  saveConfirmed(postId: number, key: TextKey, text: string): void {}
  /** The caller has checked that the text is still awaited. */
  saveSuggested(postId: number, key: TextKey, text: string): void {}
  /** Does nothing while the post is being written. */
  undo(postId: number): void {}
  /** Ends the review and any run. Does nothing for a new post. */
  endReview(postId: number): void {}
}
```

- SuggestionRepository.begin, beginAgain, addAwaited and markSeen insert the rows that are missing. Each runs in one SqlTransaction.
- TextRepository calls PostRepository.saveCaption and PostRepository.saveAltText inside its own SqlTransaction. SqlTransaction does not nest, and neither of them opens one.
- TextRepository.saveTyped on a new post inserts the text's row alone. The post stays new, so opening it still asks for the other texts. SuggestionRepository.find then gives a Suggestion with isNew, or DraftPlan could not tell that the text is the user's.
- A file over 120 lines splits by what it writes: what reads the rows goes to suggestion-rows.ts, as delivery-rows.ts did.
