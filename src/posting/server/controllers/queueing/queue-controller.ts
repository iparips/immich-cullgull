import { PostingRefusal } from '../../../models/posting-refusal'
import type { PostsView } from '../../../wire/models/posts-view'
import type { QueueView } from '../../../wire/models/queue-view'
import type { PostServices } from '../post-services'
import type { PostingRoute } from '../posting-route'
import { RequestTexts } from '../request-texts'
import { PublishRequestReader } from '../sending/publish-request-reader'

/**
 * Answers requests on the Queue.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class QueueController {
  readonly routes: readonly PostingRoute[] = [
    { method: 'GET', path: /^\/api\/queue$/, answerFn: () => this.readQueue() },
    { method: 'PUT', path: /^\/api\/queue\/order$/, answerFn: (request) => this.arrange(request) },
    { method: 'POST', path: /^\/api\/queue\/pause$/, answerFn: () => this.pause() },
    { method: 'POST', path: /^\/api\/queue\/resume$/, answerFn: () => this.resume() },
    {
      method: 'POST',
      path: /^\/api\/queue\/(\d+)$/,
      answerFn: (request, [postId]) => this.approve(request, Number(postId)),
    },
    {
      method: 'DELETE',
      path: /^\/api\/queue\/(\d+)$/,
      answerFn: (_, [postId]) => this.takeOut(Number(postId)),
    },
    {
      method: 'DELETE',
      path: /^\/api\/queue\/removals\/(\d+)$/,
      answerFn: (_, [postId]) => this.dismiss(Number(postId)),
    },
  ]

  constructor(private readonly services: PostServices) {}

  private readQueue(): Promise<Response> {
    return Promise.resolve(Response.json(this.services.queueView.read() satisfies QueueView))
  }

  private async arrange(request: Request): Promise<Response> {
    this.services.queue.arrange(await RequestTexts.readNumbers(request, 'postIds'))
    return this.answerView()
  }

  private pause(): Promise<Response> {
    this.services.queueSwitch.pause('user')
    return this.answerView()
  }

  private resume(): Promise<Response> {
    this.services.queueSwitch.resume()
    return this.answerView()
  }

  private async approve(request: Request, postId: number): Promise<Response> {
    this.services.approver.approve(postId, await PublishRequestReader.read(request))
    return this.answerView()
  }

  private takeOut(postId: number): Promise<Response> {
    const { deliveries, queue } = this.services
    if (deliveries.findDelivery(postId)?.state === 'publishing') throw PostingRefusal.locked()
    queue.remove(postId)
    return this.answerView()
  }

  private dismiss(postId: number): Promise<Response> {
    this.services.queue.dismiss(postId)
    return this.answerView()
  }

  private answerView(): Promise<Response> {
    return Promise.resolve(Response.json(this.services.viewReader.read() satisfies PostsView))
  }
}
