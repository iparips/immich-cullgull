import { describe, expect, it, vi } from 'vitest'
import { ConcurrencyLimiter } from '../concurrency-limiter'

const settle = () => new Promise((resolveFn) => setTimeout(resolveFn, 0))

describe('ConcurrencyLimiter', () => {
  describe('run', () => {
    it('starts the task at once when fewer tasks are running than the limit', async () => {
      const limiter = new ConcurrencyLimiter(1)

      expect(await limiter.run(() => Promise.resolve('done'))).toBe('done')
    })

    it('holds tasks until one finishes, then starts them in the order given, when the limit is reached', async () => {
      const limiter = new ConcurrencyLimiter(1)
      const gates = [0, 1, 2].map(() => Promise.withResolvers<void>())
      const started: number[] = []
      gates.forEach(({ promise }, index) => {
        void limiter.run(() => {
          started.push(index)
          return promise
        })
      })

      await settle()
      expect(started).toEqual([0])

      gates[0].resolve()
      await settle()
      expect(started).toEqual([0, 1])
    })

    it('rejects its own promise and starts the next when a task rejects', async () => {
      const limiter = new ConcurrencyLimiter(1)
      const next = vi.fn(() => Promise.resolve('next'))

      const failing = limiter.run(() => Promise.reject(new Error('broken')))
      const following = limiter.run(next)

      await expect(failing).rejects.toThrow('broken')
      expect(await following).toBe('next')
    })
  })
})
