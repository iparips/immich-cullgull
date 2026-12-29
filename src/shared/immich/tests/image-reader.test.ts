// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { ImageReader } from '../image-reader'
import { aFakeSender } from '../../testUtils/fake-immich'

describe('ImageReader', () => {
  describe('readImage', () => {
    const { signal } = new AbortController()
    const readFullSize = async (isEdited: boolean) => {
      const { sender } = aFakeSender()
      const fetchImage = vi.spyOn(sender, 'fetchImage').mockResolvedValue(new Response())
      await new ImageReader(sender).readImage('photo-1', 'full-size', isEdited, signal)
      return fetchImage
    }

    it('asks for fullsize without edited when the photo is unedited', async () => {
      expect(await readFullSize(false)).toHaveBeenCalledWith(
        '/api/assets/photo-1/thumbnail?size=fullsize',
        signal,
      )
    })

    it('asks for fullsize with edited=true when the photo is edited', async () => {
      expect(await readFullSize(true)).toHaveBeenCalledWith(
        '/api/assets/photo-1/thumbnail?size=fullsize&edited=true',
        signal,
      )
    })
  })
})
