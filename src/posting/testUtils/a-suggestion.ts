import type { Suggestion, TextState } from '../suggestions/models/suggestion'

/** Of the caption, empty and not awaited, unless given. */
export function aTextState(fields: Partial<TextState> = {}): TextState {
  return {
    key: null,
    origin: 'untouched',
    isAwaited: false,
    canUndo: false,
    lastSuggestion: null,
    ...fields,
  }
}

/** Of post 12, idle, with nothing written. */
export function aSuggestion(fields: Partial<Suggestion> = {}): Suggestion {
  return {
    postId: 12,
    isNew: false,
    runId: 0,
    state: 'idle',
    failure: null,
    hasWritten: false,
    isToReview: false,
    texts: [],
    ...fields,
  }
}
