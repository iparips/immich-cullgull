import type { TextKey } from '../../suggestions/models/suggestion'

/** How far Mistral is with a group's text. */
export interface SuggestionView {
  state: 'idle' | 'writing' | 'failed'
  /** Only while failed. */
  failure: string | null
  /** Every text awaited, those of photos that are gone or past the limit included. */
  awaitedCount: number
  /** Those of the caption and the photos that will be sent. */
  awaitedKeys: readonly TextKey[]
  isCaptionSuggested: boolean
  isToReview: boolean
  hasWritten: boolean
  canUndo: boolean
}
