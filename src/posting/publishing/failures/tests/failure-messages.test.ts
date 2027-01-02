import { describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { PostingRefusal } from '../../../models/posting-refusal'
import { PixelfedError } from '../../../pixelfed'
import { FailureMessages } from '../failure-messages'

const server = 'https://pixelfed.example'

describe('FailureMessages', () => {
  describe('describe', () => {
    it("quotes the server's words, and names it", () => {
      const error = new PixelfedError('It answered 422.', 422, null, 'Daily limit reached.')

      expect(FailureMessages.describe(error, server)).toBe(
        'pixelfed.example said: Daily limit reached.',
      )
    })

    it.each([
      new PixelfedError('Could not reach pixelfed.example.', null),
      new PostingRefusal('a.jpg is too large for this server.'),
      new ImmichError('Could not reach Immich.', null),
    ])("gives the error's own message: %s", (error) => {
      expect(FailureMessages.describe(error, server)).toBe(error.message)
    })

    it('gives none of the words of another kind of error', () => {
      expect(FailureMessages.describe(new Error('Disk full'), server)).toBe(
        'Something went wrong. The server log names the error.',
      )
    })
  })

  describe('describePhoto', () => {
    it('names the photo by its place', () => {
      const error = new PixelfedError('pixelfed.example answered 500.', 500)

      expect(FailureMessages.describePhoto(2, error, server)).toBe(
        'Photo 2 was not sent. pixelfed.example answered 500.',
      )
    })
  })
})
