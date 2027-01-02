import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ScheduleLogger } from '../schedule-logger'
import { SchedulePulse } from '../schedule-pulse'
import type { ScheduleRunner } from '../schedule-runner'

describe('SchedulePulse', () => {
  const runDueFn = vi.fn<ScheduleRunner['runDue']>()
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  const runner = { runDue: runDueFn } as unknown as ScheduleRunner

  beforeEach(() => {
    vi.useFakeTimers()
    vi.resetAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('start', () => {
    it('runs at once, and again 15 seconds after the end', async () => {
      runDueFn.mockResolvedValue()

      new SchedulePulse(runner, new ScheduleLogger(logger)).start()

      expect(runDueFn).toHaveBeenCalledTimes(1)
      await vi.advanceTimersByTimeAsync(14_999)
      expect(runDueFn).toHaveBeenCalledTimes(1)
      await vi.advanceTimersByTimeAsync(1)
      expect(runDueFn).toHaveBeenCalledTimes(2)
    })

    it('starts no second run during one that takes a minute', async () => {
      runDueFn.mockImplementation(() => new Promise((resolveFn) => setTimeout(resolveFn, 60_000)))

      new SchedulePulse(runner, new ScheduleLogger(logger)).start()

      await vi.advanceTimersByTimeAsync(74_999)
      expect(runDueFn).toHaveBeenCalledTimes(1)
      await vi.advanceTimersByTimeAsync(1)
      expect(runDueFn).toHaveBeenCalledTimes(2)
    })

    it('logs the name of an error alone, and runs again', async () => {
      runDueFn.mockRejectedValue(new TypeError('A secret caption'))

      new SchedulePulse(runner, new ScheduleLogger(logger)).start()
      await vi.advanceTimersByTimeAsync(0)

      expect(logger.error).toHaveBeenCalledExactlyOnceWith('Schedule failed: TypeError')
      await vi.advanceTimersByTimeAsync(15_000)
      expect(runDueFn).toHaveBeenCalledTimes(2)
    })
  })
})
