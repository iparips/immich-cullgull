// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import { MistralError } from '../../../shared/mistral'
import { DraftFailure } from '../draft-failure'
import { UnusableAnswer } from '../models/unusable-answer'

const NO_ANSWER = 'Mistral did not answer. Try again, or type it.'

describe('DraftFailure', () => {
  describe('describe', () => {
    it.each([
      ['no answer', new MistralError('Could not reach Mistral', null), NO_ANSWER],
      ['status 429', new MistralError('Mistral answered 429.', 429), NO_ANSWER],
      ['status 503', new MistralError('Mistral answered 503.', 503), NO_ANSWER],
      ['a timeout', new DOMException('Timed out', 'TimeoutError'), NO_ANSWER],
      [
        'status 401',
        new MistralError('Mistral rejected the API key', 401),
        'Mistral rejected the API key. Check MISTRAL_API_KEY in .env.',
      ],
      [
        'status 400',
        new MistralError('Mistral answered 400: No.', 400),
        'Mistral answered 400: No.',
      ],
      [
        'an answer without text',
        new UnusableAnswer(),
        'Mistral gave no text that can be used. Try again, or type it.',
      ],
      ['an error from Immich', new ImmichError('Immich answered 500', 500), 'Immich answered 500'],
      [
        'any other error',
        new Error('Secret'),
        'Something went wrong. The server log names the error.',
      ],
    ])('gives the message for %s', (_, error, message) => {
      expect(DraftFailure.describe(error)).toBe(message)
    })
  })

  describe('describeForLog', () => {
    it.each([
      [new MistralError('Mistral answered 400: No.', 400), 'MistralError, status 400'],
      [new MistralError('Could not reach Mistral', null), 'MistralError, status none'],
      ['text', 'string, status none'],
    ])('names the error and its status, and not its message', (error, expected) => {
      expect(DraftFailure.describeForLog(error)).toBe(expected)
    })
  })
})
