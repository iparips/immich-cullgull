// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { LimitsReader } from '../limits-reader'

const server = 'https://pixelfed.example'

describe('LimitsReader', () => {
  describe('readLimits', () => {
    const readLimits = (maxCharacters: unknown) => {
      const { sender, sendJson } = aFakePixelfed()
      const configuration = {
        statuses: { max_characters: maxCharacters, max_media_attachments: 4 },
        media_attachments: { image_size_limit: 15_000_000 },
      }
      const config = { limits: { media: { max_alt_text_length: 1000 } } }
      sendJson.mockImplementation((_, { path }) =>
        Promise.resolve(path === '/api/v2/instance' ? { configuration } : config),
      )
      return new LimitsReader(sender).readLimits(server)
    }

    it('returns the four limits when both answers are complete', async () => {
      expect(await readLimits(500)).toEqual({
        maxCharacters: 500,
        maxPhotos: 4,
        maxPhotoBytes: 15_000_000,
        maxAltCharacters: 1000,
      })
    })

    it.each([undefined, 0, '500'])('throws when a limit is %j', async (maxCharacters) => {
      await expect(readLimits(maxCharacters)).rejects.toThrow(
        'pixelfed.example did not answer as a Pixelfed server does.',
      )
    })
  })
})
