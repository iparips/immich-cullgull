import type { SuggestionView } from '../wire/models/suggestion-view'
import { Quantity } from './quantity'

/** What Mistral is doing for a group, in words. */
export class MistralLine {
  static readonly noKey = 'Add MISTRAL_API_KEY to .env to use this.'

  /** Null when there is nothing to say. */
  static describe(suggestion: SuggestionView | null): string | null {
    if (suggestion?.state !== 'writing') return suggestion?.failure ?? null
    const { length } = suggestion.awaitedKeys
    const count = length > 0 ? ` ${Quantity.write(length, 'text')} to go.` : ''
    return `Mistral is writing.${count}`
  }
}
