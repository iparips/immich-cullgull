import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PhotoDecoder } from '../photo-decoder'

const aBitmap = (width: number, height: number) => ({ width, height, close: vi.fn() })

describe('PhotoDecoder', () => {
  describe('decode', () => {
    const file = new Blob(['jpeg'])
    const createBitmap = vi.fn()
    const transferFromImageBitmap = vi.fn()

    beforeEach(() => {
      createBitmap.mockReset()
      transferFromImageBitmap.mockReset()
      vi.stubGlobal('createImageBitmap', createBitmap)
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
        transferFromImageBitmap,
      } as unknown as RenderingContext)
    })

    afterEach(() => {
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    })

    it("returns the photo unshrunk, with a half-size copy, when the size is the photo's own", async () => {
      const [full, half] = [aBitmap(401, 300), aBitmap(201, 150)]
      createBitmap.mockResolvedValueOnce(full).mockResolvedValueOnce(half)

      const decoded = await PhotoDecoder.decode(file, { width: 401, height: 300 })

      expect(createBitmap.mock.calls).toEqual([
        [file],
        [full, { resizeWidth: 201, resizeHeight: 150, resizeQuality: 'high' }],
      ])
      expect(transferFromImageBitmap.mock.calls).toEqual([[full], [half]])
      expect([decoded.full.width, decoded.full.height]).toEqual([401, 300])
      expect([decoded.half.width, decoded.half.height]).toEqual([201, 150])
    })

    it('shrinks to a smaller size and closes the larger bitmap', async () => {
      const [original, full] = [aBitmap(400, 300), aBitmap(200, 150)]
      createBitmap
        .mockResolvedValueOnce(original)
        .mockResolvedValueOnce(full)
        .mockResolvedValueOnce(aBitmap(100, 75))

      const decoded = await PhotoDecoder.decode(file, { width: 200, height: 150 })

      expect(createBitmap.mock.calls[1]).toEqual([
        original,
        { resizeWidth: 200, resizeHeight: 150, resizeQuality: 'high' },
      ])
      expect(original.close).toHaveBeenCalledOnce()
      expect(decoded.full.width).toBe(200)
    })

    it('does not enlarge a file smaller than the size asked for', async () => {
      createBitmap.mockResolvedValueOnce(aBitmap(100, 75)).mockResolvedValueOnce(aBitmap(50, 38))

      const decoded = await PhotoDecoder.decode(file, { width: 400, height: 300 })

      expect(decoded.full.width).toBe(100)
    })

    it('rejects when the file cannot be opened', async () => {
      createBitmap.mockRejectedValue(new DOMException('Not an image', 'InvalidStateError'))

      await expect(PhotoDecoder.decode(file, { width: 1, height: 1 })).rejects.toThrow(
        'Not an image',
      )
    })
  })
})
