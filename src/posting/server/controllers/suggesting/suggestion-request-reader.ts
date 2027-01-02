import { BadRequest } from '../../../../shared/server'
import type { SuggestionRequest, UnsavedText } from '../../../wire/models/suggestion-request'

export class SuggestionRequestReader {
  /** Throws BadRequest when a field is missing or is not text. */
  static async read(request: Request): Promise<SuggestionRequest> {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    const isAgain = body?.isAgain
    const unsaved = body?.unsaved
    if (typeof isAgain !== 'boolean') throw new BadRequest('The request has no isAgain.')
    if (!Array.isArray(unsaved) || !unsaved.every((text) => SuggestionRequestReader.isText(text))) {
      throw new BadRequest('The request has no unsaved.')
    }
    return { isAgain, unsaved }
  }

  private static isText(value: unknown): value is UnsavedText {
    const { key, text } = (value ?? {}) as Partial<UnsavedText>
    return (key === null || typeof key === 'string') && typeof text === 'string'
  }
}
