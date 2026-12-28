// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AssetReader, ImmichRequestSender } from '../../../immich'
import { aPhoto } from '../../../testUtils/a-photo'
import { RedrawWaiter } from '../redraw-waiter'
import { aCropDetails } from '../../../testUtils/a-crop-details'

const [BEFORE, STORED, REDRAWN] = [0, 1, 2].map((second) => `2026-05-01T10:00:0${second}.000Z`)

describe('RedrawWaiter', () => {
  describe('run', () => {
    const assetReader = new AssetReader(
      new ImmichRequestSender('http://immich.test', 'key', vi.fn()),
    )
    const read = vi.spyOn(assetReader, 'read')
    const send = vi.fn<() => Promise<void>>()
    const waiter = new RedrawWaiter(assetReader)
    const before = aCropDetails({ updatedAt: BEFORE })
    const stored = aCropDetails({ updatedAt: STORED })

    beforeEach(() => {
      vi.resetAllMocks()
      vi.useFakeTimers()
      send.mockResolvedValue()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('is redrawn at once when the size has changed by the first read', async () => {
      const photo = aPhoto({ height: 1000 })
      read.mockResolvedValue(aCropDetails({ photo, updatedAt: STORED }))

      expect(await waiter.run(before, send)).toEqual({ photo, isRedrawn: true })
      expect(send).toHaveBeenCalledOnce()
    })

    it('is redrawn once updatedAt moves on after the edit was stored', async () => {
      const photo = aPhoto({ pictureVersion: REDRAWN })
      read.mockResolvedValue(aCropDetails({ photo, updatedAt: REDRAWN }))
      read.mockResolvedValueOnce(stored).mockResolvedValueOnce(stored)

      const running = waiter.run(before, send)
      await vi.runAllTimersAsync()

      expect(await running).toEqual({ photo, isRedrawn: true })
      expect(read).toHaveBeenCalledTimes(3)
    })

    it('is not redrawn when nothing changes in time, and gives the photo as last read', async () => {
      read.mockResolvedValue(stored)

      const running = waiter.run(before, send)
      await vi.runAllTimersAsync()

      expect(await running).toEqual({ photo: stored.photo, isRedrawn: false })
    })

    it('throws and reads nothing when the change is refused', async () => {
      send.mockRejectedValue(new Error('Immich said no'))

      await expect(waiter.run(before, send)).rejects.toThrow('Immich said no')
      expect(read).not.toHaveBeenCalled()
    })
  })
})
