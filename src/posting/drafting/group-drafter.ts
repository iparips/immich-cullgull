import type { Logger } from '../../shared/server'
import { PostingRefusal } from '../models/posting-refusal'
import type { SuggestionSettings } from '../settings'
import type { SuggestionRepository } from '../suggestions'
import type { TextKey } from '../suggestions/models/suggestion'
import { DraftFailure } from './draft-failure'
import type { DraftPlanReader } from './draft-plan-reader'
import type { DraftRunner } from './draft-runner'
import type { DraftPlan } from './models/draft-plan'

export interface Drafting {
  /** Null without a key for Mistral. */
  runner: DraftRunner | null
  logger: Logger
}

/**
 * Decides when Mistral writes for a group, and which of its texts. What it decides is saved before
 * a method returns. Each promise settles when the writing is over, and never rejects.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class GroupDrafter {
  constructor(
    private readonly reader: DraftPlanReader,
    private readonly suggestions: SuggestionRepository,
    private readonly settings: SuggestionSettings,
    private readonly drafting: Drafting,
  ) {}

  draftMade(postId: number): Promise<void> {
    const plan = this.reader.read(postId)
    return plan === null ? Promise.resolve() : this.draftUnasked(plan, plan.listUntouched())
  }

  /** Also keeps its texts as seen, so that turning the tick on later sends none of them. */
  draftOpened(postId: number): Promise<void> {
    const plan = this.reader.read(postId)
    if (plan === null) return Promise.resolve()
    const isNew = plan.isNew()
    const keys = isNew ? plan.listUntouched() : plan.listUnseen()
    this.suggestions.markSeen(postId, plan.listKeys())
    return isNew || plan.isDrafted() ? this.draftUnasked(plan, keys) : Promise.resolve()
  }

  draftAdded(postId: number, assetIds: readonly string[]): Promise<void> {
    const plan = this.reader.read(postId)
    if (!plan?.isDrafted()) return Promise.resolve()
    const keys = plan.listUntouched().filter((key) => key !== null && assetIds.includes(key))
    return this.draftUnasked(plan, keys)
  }

  /** Throws PostingRefusal at once without a key, or for a post that cannot be drafted. */
  draftAnother(postId: number): Promise<void> {
    const { runner, plan } = this.prepareAsked(postId)
    if (plan.isWriting()) return Promise.resolve()
    return runner.run(this.suggestions.begin(postId, plan.listReplaceable()))
  }

  /** Throws as draftAnother does. Does nothing for a post that is not failed. */
  draftAgain(postId: number): Promise<void> {
    const { runner, plan } = this.prepareAsked(postId)
    if (!plan.hasFailed()) return Promise.resolve()
    return runner.run(this.suggestions.beginAgain(postId))
  }

  /** Runs once, after the server has its port. */
  recover(): void {
    const count = this.suggestions.failInterrupted(DraftFailure.interrupted)
    if (count > 0) this.drafting.logger.warn(`Text cut off by the last stop: ${count} posts`)
  }

  private prepareAsked(postId: number): { runner: DraftRunner; plan: DraftPlan } {
    const { runner } = this.drafting
    if (runner === null) throw PostingRefusal.noMistral()
    const plan = this.reader.read(postId)
    if (plan === null) throw PostingRefusal.notHere()
    return { runner, plan }
  }

  /** A failed post waits for "Try again", and a run under way takes the texts itself. */
  private draftUnasked(plan: DraftPlan, keys: readonly TextKey[]): Promise<void> {
    const { runner } = this.drafting
    const postId = plan.post.id
    if (runner === null || !this.settings.read().isOn || keys.length === 0) return Promise.resolve()
    if (plan.isWriting() || plan.hasFailed()) {
      this.suggestions.addAwaited(postId, keys)
      return Promise.resolve()
    }
    return runner.run(this.suggestions.begin(postId, keys))
  }
}
