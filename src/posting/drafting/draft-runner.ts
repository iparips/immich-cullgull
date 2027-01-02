import { ConcurrencyLimiter } from '../../shared/concurrency'
import type { Logger } from '../../shared/server'
import type { SuggestionRepository, TextRepository } from '../suggestions'
import type { TextKey } from '../suggestions/models/suggestion'
import type { SuggestionRun } from '../suggestions/models/suggestion-run'
import type { AltTextWriter } from './alt-text-writer'
import type { CaptionWriter } from './caption-writer'
import { DraftFailure } from './draft-failure'
import type { DraftPlanReader } from './draft-plan-reader'

const GROUPS_AT_ONCE = 2

export interface DraftWriters {
  altTexts: AltTextWriter
  captions: CaptionWriter
}

export interface DraftKeepers {
  suggestions: SuggestionRepository
  texts: TextRepository
}

/**
 * Writes the texts that a post waits for, and drops each answer that nobody waits for any more.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class DraftRunner {
  private readonly limiter = new ConcurrencyLimiter(GROUPS_AT_ONCE)

  constructor(
    private readonly reader: DraftPlanReader,
    private readonly writers: DraftWriters,
    private readonly keepers: DraftKeepers,
    private readonly logger: Logger,
  ) {}

  /** Writes what is awaited, one text at a time, two groups at once. Never rejects. */
  async run(run: SuggestionRun): Promise<void> {
    await this.limiter.run(() => this.writeNext(run).catch((error) => this.fail(run, error)))
  }

  /** Alt texts first, since the caption is written from them. */
  private async writeNext(run: SuggestionRun): Promise<void> {
    const plan = this.reader.read(run.postId)
    const photo = plan?.findAwaitedPhoto(run) ?? null
    if (plan !== null && photo !== null) {
      await this.writeText(run, photo.found.assetId, this.writers.altTexts.write(plan, photo))
      return this.writeNext(run)
    }
    if (plan?.isAwaiting(run, null)) {
      await this.writeText(run, null, this.writers.captions.write(plan))
      return this.writeNext(run)
    }
    this.finish(run, plan?.isWrittenBy(run) ?? false)
  }

  /**
   * Nothing may be awaited between the check and the save, or the user could type in between. An
   * error on a text that is no longer awaited is dropped, as its answer would be.
   */
  private async writeText(
    run: SuggestionRun,
    key: TextKey,
    writing: Promise<string>,
  ): Promise<void> {
    const [outcome] = await Promise.allSettled([writing])
    if (!this.isAwaiting(run, key)) return
    if (outcome.status === 'rejected') throw outcome.reason
    this.keepers.texts.saveSuggested(run.postId, key, outcome.value)
  }

  private isAwaiting(run: SuggestionRun, key: TextKey): boolean {
    return this.reader.read(run.postId)?.isAwaiting(run, key) ?? false
  }

  /** Nothing is awaited between reading the plan and this, so no text added meanwhile is missed. */
  private finish(run: SuggestionRun, isWritten: boolean): void {
    this.keepers.suggestions.finish(run)
    if (isWritten) this.logger.info(`Text written: post ${run.postId}`)
  }

  /** When even this cannot be saved, the post stays writing, and the next start fails it. */
  private fail(run: SuggestionRun, error: unknown): void {
    this.logFailure(run, error)
    try {
      this.keepers.suggestions.fail(run, DraftFailure.describe(error))
    } catch (saveError) {
      this.logFailure(run, saveError)
    }
  }

  private logFailure({ postId }: SuggestionRun, error: unknown): void {
    this.logger.warn(`Text not written: post ${postId}, ${DraftFailure.describeForLog(error)}`)
  }
}
