import { afterEach, describe, expect, it, vi } from 'vitest'
import { ThumbnailSize } from '../thumbnail-size'
import { ThumbnailSizeRepository } from '../thumbnail-size-repository'

const refuseStorage = () =>
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new Error('Storage is off')
  })

describe('ThumbnailSizeRepository', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('read', () => {
    it('gives the size last saved', () => {
      ThumbnailSizeRepository.save(new ThumbnailSize(320))
      ThumbnailSizeRepository.save(new ThumbnailSize(400))

      expect(ThumbnailSizeRepository.read()).toEqual(new ThumbnailSize(400))
    })

    it('is the smallest when the browser refuses to read', () => {
      ThumbnailSizeRepository.save(new ThumbnailSize(320))
      refuseStorage()

      expect(ThumbnailSizeRepository.read()).toBe(ThumbnailSize.SMALLEST)
    })
  })

  describe('save', () => {
    it('does not throw when the browser refuses to write', () => {
      refuseStorage()

      expect(() => ThumbnailSizeRepository.save(new ThumbnailSize(320))).not.toThrow()
    })
  })
})
