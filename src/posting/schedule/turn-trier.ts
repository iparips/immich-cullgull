import { ImmichError } from '../../shared/immich'
import type { AccountRepository } from '../accounts'
import type { AlbumImporter } from '../groups'
import type { PixelfedSession } from '../pixelfed/models/pixelfed-session'
import type { PostPublisher } from '../publishing'
import { PublishOrder } from '../publishing/models/publish-order'
import { PublishRefusal } from '../publishing/models/publish-refusal'
import type { QueueEntry } from '../queue/models/queue-entry'
import type { Turn } from '../queue/models/turn'
import type { ScheduleParts } from './models/schedule-parts'
import type { ScheduleLogger } from './schedule-logger'
import type { TurnRecorder } from './turn-recorder'

const EDIT_WAIT_MS = 5 * 60_000
const NO_WORDS = 'Something went wrong. The server log names the error.'

export interface TrySteps {
  importer: AlbumImporter
  accounts: AccountRepository
  publisher: PostPublisher
  recorder: TurnRecorder
}

interface SentPost {
  postId: number
  finished: Promise<void>
}

/**
 * Makes one try of a posting time.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class TurnTrier {
  constructor(
    private readonly parts: ScheduleParts,
    private readonly steps: TrySteps,
    private readonly logger: ScheduleLogger,
    private readonly nowFn: () => number,
  ) {}

  /** Resolves once the attempt, and any look after it, is over. Saves what went wrong. */
  async tryNext(turn: Turn): Promise<void> {
    this.steps.recorder.recordTry(turn)
    if (!(await this.readAlbum(turn))) return
    const session = await this.steps.accounts.openSession()
    const sent = this.startNext(turn, session)
    if (sent === null) return
    await sent.finished
    this.steps.recorder.recordTrouble(turn, sent.postId)
  }

  /** Takes changed groups out of the Queue too. False when it could not be read. */
  private async readAlbum({ dueAt }: Turn): Promise<boolean> {
    try {
      await this.steps.importer.importChosen()
      return true
    } catch (error) {
      this.logger.logAlbumNotRead(dueAt, error)
      this.parts.turns.saveTrouble(dueAt, error instanceof ImmichError ? error.message : NO_WORDS)
      return false
    }
  }

  /**
   * Null when nothing was sent. Awaits nothing until the attempt is saved, or "Pause" and
   * "Publish now" could come in between.
   */
  private startNext(turn: Turn, session: PixelfedSession | null): SentPost | null {
    if (!this.parts.turns.isOpen(turn.dueAt)) return null
    if (this.parts.queueSwitch.pauseForOtherAccount()) return null
    return this.startFirst(turn, session)
  }

  private startFirst(turn: Turn, session: PixelfedSession | null): SentPost | null {
    const entry = this.parts.queue.list().find(({ postId }) => !this.isLocked(postId))
    if (!entry) {
      this.steps.recorder.recordEnd(turn, { kind: 'end', outcome: 'none', postId: null })
      return null
    }
    const editedUntilMs = TurnTrier.findEditEnd(entry)
    if (editedUntilMs > this.nowFn()) {
      this.parts.turns.saveNextTry(turn.dueAt, new Date(editedUntilMs).toISOString(), 'edit')
      return null
    }
    return this.start(turn, entry.postId, session)
  }

  private start(turn: Turn, postId: number, session: PixelfedSession | null): SentPost | null {
    try {
      const order = new PublishOrder(postId, null, turn.dueAt)
      return { postId, finished: this.steps.publisher.start(order, session).finished }
    } catch (error) {
      const canGoOn = error instanceof PublishRefusal && this.passOver(turn, postId, error)
      return canGoOn ? this.startFirst(turn, session) : TurnTrier.stopAt(error)
    }
  }

  /** False when no other group could go out either. */
  private passOver(turn: Turn, postId: number, { kind, message }: PublishRefusal): boolean {
    if (kind === 'access') {
      this.steps.recorder.recordEnd(turn, { kind: 'end', outcome: 'access', postId })
      return false
    }
    this.parts.queue.remove(postId, message)
    this.logger.logStopped(postId)
    return true
  }

  /** An error that is no refusal is for the log. */
  private static stopAt(error: unknown): null {
    if (error instanceof PublishRefusal) return null
    throw error
  }

  private isLocked(postId: number): boolean {
    return this.parts.deliveries.isLocked(postId)
  }

  /** Until then the user may still be at its text. */
  private static findEditEnd({ editedAt }: QueueEntry): number {
    return editedAt === null ? -Infinity : Date.parse(editedAt) + EDIT_WAIT_MS
  }
}
