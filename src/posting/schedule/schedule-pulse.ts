import type { ScheduleLogger } from './schedule-logger'
import type { ScheduleRunner } from './schedule-runner'

/** Short, so that a computer that wakes late notices a posting time soon. */
const PAUSE_MS = 15_000

/**
 * Keeps the schedule going for as long as the process lives.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class SchedulePulse {
  constructor(
    private readonly runner: ScheduleRunner,
    private readonly logger: ScheduleLogger,
  ) {}

  /** At once, and again 15 seconds after each end. An error is logged. */
  start(): void {
    void this.beat()
  }

  private async beat(): Promise<void> {
    try {
      await this.runner.runDue()
    } catch (error) {
      this.logger.logFailed(error)
    }
    setTimeout(() => this.start(), PAUSE_MS)
  }
}
