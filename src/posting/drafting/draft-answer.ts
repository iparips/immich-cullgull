import { HashtagLine } from './hashtag-line'
import { UnusableAnswer } from './models/unusable-answer'

const TEXT = { type: 'string' }

/** What Mistral is to answer with, and the text made of it. */
export class DraftAnswer {
  static readonly ALT_TEXT_SCHEMA = {
    type: 'object',
    properties: { altText: TEXT },
    required: ['altText'],
    additionalProperties: false,
  }

  static readonly CAPTION_SCHEMA = {
    type: 'object',
    properties: { caption: TEXT, hashtags: { type: 'array', items: TEXT } },
    required: ['caption', 'hashtags'],
    additionalProperties: false,
  }

  /** Trimmed. Throws UnusableAnswer when it is blank or no text. */
  static readAltText(answer: unknown): string {
    return DraftAnswer.readText((answer as { altText?: unknown } | null)?.altText)
  }

  /** With its line of hashtags. Throws as readAltText does. */
  static readCaption(answer: unknown): string {
    const { caption, hashtags } = (answer ?? {}) as { caption?: unknown; hashtags?: unknown }
    const text = DraftAnswer.readText(caption)
    if (!Array.isArray(hashtags) || !hashtags.every((tag) => typeof tag === 'string')) {
      throw new UnusableAnswer()
    }
    const line = HashtagLine.build(hashtags)
    return line === '' ? text : `${text}\n\n${line}`
  }

  private static readText(value: unknown): string {
    const text = typeof value === 'string' ? value.trim() : ''
    if (text === '') throw new UnusableAnswer()
    return text
  }
}
