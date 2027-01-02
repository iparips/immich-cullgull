// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { PreparedPhotoReader } from '../../photos'
import { aFoundPhoto } from '../../testUtils/a-found-photo'
import { ContentPhoto } from '../models/content-photo'
import { PlannedPhoto } from '../models/planned-photo'
import { PreparedFileReader } from '../prepared-file-reader'

describe('PreparedFileReader', () => {
  describe('readFiles', () => {
    it('gives the bytes of each photo in order, under a name that tells its place alone', async () => {
      const read = vi.fn<PreparedPhotoReader['read']>()
      read.mockImplementation(({ assetId }) => Promise.resolve(Buffer.from(`picture ${assetId}`)))
      const reader = new PreparedFileReader({ read } as unknown as PreparedPhotoReader)
      const plan = (assetId: string, altText: string) =>
        new PlannedPhoto(new ContentPhoto(assetId, altText, 'key'), aFoundPhoto({ assetId }), 1000)
      const photos = [plan('a', 'A tram'), plan('b', '')]

      const files = await reader.readFiles(photos)

      expect(read).toHaveBeenCalledWith(photos[0].found, 1000)
      expect(files).toEqual([
        {
          photo: photos[0],
          upload: { name: 'photo-1.jpg', bytes: Buffer.from('picture a'), altText: 'A tram' },
        },
        {
          photo: photos[1],
          upload: { name: 'photo-2.jpg', bytes: Buffer.from('picture b'), altText: '' },
        },
      ])
    })
  })
})
