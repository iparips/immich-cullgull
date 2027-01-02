/** The photo's ID in Immich, or null for the caption. */
export type TextKey = string | null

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
