import { PostingRefusal } from '../../../models/posting-refusal'
import type { GroupProgress } from '../../../wire/models/group-progress'
import type { PostsView } from '../../../wire/models/posts-view'
import type { PostServices } from '../post-services'
import type { PostingRoute } from '../posting-route'
import { SuggestionRequestReader } from './suggestion-request-reader'

const ACCEPTED = 202

/**
 * Answers requests to have Mistral write for a group, and tells the page how far each has come. The
 * writing goes on without the page.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class SuggestionController {
  readonly routes: readonly PostingRoute[] = [
    {
      method: 'POST',
      path: /^\/api\/posts\/(\d+)\/opened$/,
      answerFn: (_, [postId]) => this.open(Number(postId)),
    },
    {
      method: 'POST',
      path: /^\/api\/posts\/(\d+)\/suggestions$/,
      answerFn: (request, [postId]) => this.suggest(request, Number(postId)),
    },
    {
      method: 'POST',
      path: /^\/api\/posts\/(\d+)\/suggestions\/undo$/,
      answerFn: (_, [postId]) => this.undo(Number(postId)),
    },
    { method: 'GET', path: /^\/api\/suggestions$/, answerFn: () => this.listProgress() },
  ]

  constructor(private readonly services: PostServices) {}

  /** Nothing is written for a queued group, or text that nobody has read could go out. */
  private open(postId: number): Promise<Response> {
    const { queue, drafter } = this.services
    if (!queue.isQueued(postId)) void drafter.draftOpened(postId)
    return Promise.resolve(this.answerView())
  }

  /**
   * Takes the group out of the Queue, since nobody has read the new text. From the lock to the start
   * of the run nothing may be awaited, or a publish could begin.
   */
  private async suggest(request: Request, postId: number): Promise<Response> {
    const { isAgain, unsaved } = await SuggestionRequestReader.read(request)
    this.refuseLocked(postId)
    const { texts, drafter, queue } = this.services
    unsaved.forEach(({ key, text }) => texts.saveTyped(postId, key, text))
    queue.remove(postId)
    void (isAgain ? drafter.draftAgain(postId) : drafter.draftAnother(postId))
    return this.answerView(ACCEPTED)
  }

  private undo(postId: number): Promise<Response> {
    this.refuseLocked(postId)
    this.services.texts.undo(postId)
    return Promise.resolve(this.answerView())
  }

  private listProgress(): Promise<Response> {
    const progress = this.services.suggestions
      .listSuggestions()
      .filter(({ state }) => state === 'writing')
      .map(({ postId, texts }) => ({
        postId,
        awaitedCount: texts.filter(({ isAwaited }) => isAwaited).length,
      }))
    return Promise.resolve(Response.json(progress satisfies GroupProgress[]))
  }

  private refuseLocked(postId: number): void {
    if (this.services.deliveries.isLocked(postId)) throw PostingRefusal.locked()
  }

  private answerView(status = 200): Response {
    return Response.json(this.services.viewReader.read() satisfies PostsView, { status })
  }
}
