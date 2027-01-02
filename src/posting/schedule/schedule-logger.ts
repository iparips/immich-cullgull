import type { Logger } from '../../shared/server'
import { ErrorCause } from '../publishing'
import type { Turn } from '../queue/models/turn'
import type { EndStep } from './models/turn-step'

/** Logs times, IDs, statuses and error names alone. */
export class ScheduleLogger {
  constructor(private readonly logger: Logger) {}

  logOpened({ dueAt, openedAt }: Turn): void {
    const lateSeconds = Math.round((Date.parse(openedAt) - Date.parse(dueAt)) / 1000)
    this.logger.info(`Posting time ${dueAt}: opened ${lateSeconds} s later`)
  }

  logEnded({ dueAt }: Turn, { outcome, postId }: EndStep): void {
    const post = postId === null ? '' : `, post ${postId}`
    this.logger.info(`Posting time ${dueAt}: ended as ${outcome}${post}`)
  }

  logAlbumNotRead(dueAt: string, error: unknown): void {
    this.logger.error(`Posting time ${dueAt}: album not read, ${ErrorCause.describe(error)}`)
  }

  logStopped(postId: number): void {
    this.logger.warn(`Taken out of the Queue: post ${postId}, stopped by a problem`)
  }

  logFailed(error: unknown): void {
    this.logger.error(`Schedule failed: ${ErrorCause.describe(error)}`)
  }
}
