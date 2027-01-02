import { describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { PixelfedError } from '../../../pixelfed'
import { ErrorCause } from '../error-cause'

describe('ErrorCause', () => {
  describe('describe', () => {
    it.each([
      ['the status of a refusal', new PixelfedError('Words of a server', 422), 'status 422'],
      ['no answer when there was none', new ImmichError('Could not reach it', null), 'no answer'],
      ['the name of any other error', new RangeError('Words'), 'RangeError'],
      ['the type of what is no error', 'Words', 'string'],
    ])('gives %s', (_, error, cause) => {
      expect(ErrorCause.describe(error)).toBe(cause)
    })
  })
})
