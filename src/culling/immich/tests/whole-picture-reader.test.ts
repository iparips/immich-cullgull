// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { ImageReader } from '../../../shared/immich'
import { WholePictureReader } from '../whole-picture-reader'
import { aFakeSender } from '../../../shared/testUtils/fake-immich'

describe('WholePictureReader', () => {
  describe('readWholePicture', () => {
    const FULL_SIZE = 'http://immich.test/api/assets/photo-1/thumbnail?size=fullsize'
    const answerFrom = (url: string, text: string, etag?: string) =>
      Object.defineProperty(new Response(text, { headers: etag ? { etag } : {} }), 'url', {
        value: url,
      })
    const read = async (isEdited: boolean, ...answers: Response[]) => {
      const { sender } = aFakeSender()
      const fetchImage = vi.spyOn(sender, 'fetchImage')
      answers.forEach((answer) => fetchImage.mockResolvedValueOnce(answer))
      const reader = new WholePictureReader(new ImageReader(sender))
      const picture = await reader.readWholePicture('photo-1', isEdited)
      const paths = fetchImage.mock.calls.map(([path]) => path)
      return { text: picture && new TextDecoder().decode(picture), paths }
    }

    it.each([true, false])('returns the original file, edited %s, with one request', async (is) => {
      const url = 'http://immich.test/api/assets/photo-1/original?'

      const { text, paths } = await read(is, answerFrom(url, 'original'))

      expect(text).toBe('original')
      expect(paths).toEqual(['/api/assets/photo-1/thumbnail?size=fullsize'])
    })

    it('returns null when Immich sends its preview', async () => {
      const url = 'http://immich.test/api/assets/photo-1/thumbnail?size=preview'

      expect((await read(false, answerFrom(url, 'preview'))).text).toBeNull()
    })

    it("returns Immich's own full-size picture of an unedited photo", async () => {
      expect((await read(false, answerFrom(FULL_SIZE, 'whole'))).text).toBe('whole')
    })

    it.each([
      ['the picture when the cropped one differs', 'tag-1', 'tag-2', 'whole'],
      ['null when both are the same', 'tag-1', 'tag-1', null],
      ['null when neither has an ETag', undefined, undefined, null],
      ['null when the cropped one has no ETag', 'tag-1', undefined, null],
    ])('for an edited photo returns %s', async (...[, tag, croppedTag, expected]) => {
      const { text, paths } = await read(
        true,
        answerFrom(FULL_SIZE, 'whole', tag),
        answerFrom(FULL_SIZE, 'cropped', croppedTag),
      )

      expect(text).toBe(expected)
      expect(paths[1]).toBe('/api/assets/photo-1/thumbnail?size=fullsize&edited=true')
    })
  })
})
