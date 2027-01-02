import type { Suggestion, TextState } from '../suggestions/models/suggestion'
import type { SuggestionView } from '../wire/models/suggestion-view'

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

/** Written and reviewed, with nothing to undo. awaitedCount follows awaitedKeys unless given. */
export function aSuggestionView(fields: Partial<SuggestionView> = {}): SuggestionView {
  const { awaitedKeys = [] } = fields
  return {
    state: 'idle',
    failure: null,
    awaitedCount: awaitedKeys.length,
    awaitedKeys,
    isCaptionSuggested: false,
    isToReview: false,
    hasWritten: true,
    canUndo: false,
    ...fields,
  }
}
