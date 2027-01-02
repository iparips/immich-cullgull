import type { TextKey } from '../../suggestions/models/suggestion'

export interface UnsavedText {
  /** Null for the caption. */
  key: TextKey
  text: string
}

export interface SuggestionRequest {
  /** True for "Try again". */
  isAgain: boolean
  /** What this tab typed and has not saved. */
  unsaved: readonly UnsavedText[]
}
