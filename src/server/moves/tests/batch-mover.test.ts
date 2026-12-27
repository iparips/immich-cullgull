// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BatchMover } from '../batch-mover'
import { MovedPhotos } from '../moved-photos'

const buildIds = (length: number) => Array.from({ length }, (_, index) => `photo-${index}`)

describe('BatchMover', () => {
  const sendFn = vi.fn<(batch: string[]) => Promise<void>>()

  beforeEach(() => {
    sendFn.mockReset().mockResolvedValue()
  })

  describe('move', () => {
    const readMovedIdsFn = vi.fn<() => Promise<string[]>>()
    const photoIds = buildIds(1200)

    beforeEach(() => {
      readMovedIdsFn.mockReset().mockResolvedValue([])
    })

    it('sends batches of up to 500 and reports every photo moved when none is refused', async () => {
      const moved = await BatchMover.move(photoIds, sendFn, readMovedIdsFn)

      expect(sendFn.mock.calls).toEqual([
        [photoIds.slice(0, 500)],
        [photoIds.slice(500, 1000)],
        [photoIds.slice(1000)],
      ])
      expect(readMovedIdsFn).not.toHaveBeenCalled()
      expect(moved).toEqual(new MovedPhotos(photoIds, null))
    })

    describe('when the second batch is refused', () => {
      beforeEach(() => {
        sendFn.mockResolvedValueOnce().mockRejectedValueOnce(new Error('Immich said no'))
      })

      it('stops, and reports what readMovedIdsFn finds', async () => {
        readMovedIdsFn.mockResolvedValue(photoIds.slice(0, 700))

        const moved = await BatchMover.move(photoIds, sendFn, readMovedIdsFn)

        expect(sendFn).toHaveBeenCalledTimes(2)
        expect(moved).toEqual(new MovedPhotos(photoIds.slice(0, 700), 'Immich said no'))
      })

      it('reports only the finished batch when readMovedIdsFn fails too', async () => {
        readMovedIdsFn.mockRejectedValue(new Error('gone'))

        const moved = await BatchMover.move(photoIds, sendFn, readMovedIdsFn)

        expect(moved).toEqual(
          new MovedPhotos(
            photoIds.slice(0, 500),
            'Immich said no. The album could not be read again, so reload the page.',
          ),
        )
      })
    })

    it('sends nothing and reports none moved when given no photos', async () => {
      const moved = await BatchMover.move([], sendFn, readMovedIdsFn)

      expect(sendFn).not.toHaveBeenCalled()
      expect(moved).toEqual(new MovedPhotos([], null))
    })
  })

  describe('sendAll', () => {
    it('rejects and sends no second batch when the first is refused', async () => {
      sendFn.mockRejectedValue(new Error('Immich said no'))

      await expect(BatchMover.sendAll(buildIds(700), sendFn)).rejects.toThrow('Immich said no')
      expect(sendFn).toHaveBeenCalledOnce()
    })
  })
})
