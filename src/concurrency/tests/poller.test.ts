import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Poller } from '../poller'

describe('Poller', () => {
  describe('poll', () => {
    const poller = new Poller(2000)
    const isDone = (value: number) => value === 3

    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('returns a value done at the first read without waiting', async () => {
      expect(await poller.poll(() => Promise.resolve(3), isDone)).toBe(3)
    })

    it('returns a value done at the third read after a second', async () => {
      const startMs = Date.now()
      const read = vi.fn<() => Promise<number>>().mockResolvedValue(3)
      read.mockResolvedValueOnce(1).mockResolvedValueOnce(2)

      const polling = poller.poll(read, isDone)
      await vi.runAllTimersAsync()

      expect(await polling).toBe(3)
      expect(Date.now() - startMs).toBe(1000)
    })

    it('returns the last value once the time is up', async () => {
      const read = vi.fn<() => Promise<number>>().mockResolvedValue(2)

      const polling = poller.poll(read, isDone)
      await vi.runAllTimersAsync()

      expect(await polling).toBe(2)
      expect(read).toHaveBeenCalledTimes(5)
    })

    it('throws the error of a read that fails', async () => {
      const polling = poller.poll(() => Promise.reject(new Error('Immich said no')), isDone)

      await expect(polling).rejects.toThrow('Immich said no')
    })
  })
})
