import type { Suggestion, TextKey } from '../suggestions/models/suggestion'
import type { SuggestionView } from '../wire/models/suggestion-view'

export class SuggestionViewBuilder {
  /** Null for a new group. One that failed is idle when nothing that will be sent is awaited. */
  static build(sentIds: readonly string[], suggestion: Suggestion | null): SuggestionView | null {
    if (suggestion === null || suggestion.isNew) return null
    const { hasWritten, isToReview, texts } = suggestion
    const awaited = texts.filter(({ isAwaited }) => isAwaited)
    const awaitedKeys = awaited
      .map(({ key }) => key)
      .filter((key) => key === null || sentIds.includes(key))
    return {
      ...SuggestionViewBuilder.buildState(suggestion, awaitedKeys.length > 0),
      awaitedCount: awaited.length,
      awaitedKeys,
      isCaptionSuggested: SuggestionViewBuilder.isSuggested(suggestion, null),
      isToReview,
      hasWritten,
      canUndo: texts.some(({ canUndo }) => canUndo),
    }
  }

  /** Whether that text is Mistral's, and not reviewed. */
  static isSuggested(suggestion: Suggestion | null, key: TextKey): boolean {
    const text = suggestion?.texts.find((state) => state.key === key)
    return text?.origin === 'suggested'
  }

  private static buildState(
    { state, failure }: Suggestion,
    isAwaiting: boolean,
  ): Pick<SuggestionView, 'state' | 'failure'> {
    const isOver = state === 'failed' && !isAwaiting
    return isOver ? { state: 'idle', failure: null } : { state, failure }
  }
}
