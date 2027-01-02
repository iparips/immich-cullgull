import { DeliveryViewBuilder } from '../../../posts-view'
import type { GroupDelivery } from '../../../wire/models/group-delivery'
import type { PostsView } from '../../../wire/models/posts-view'
import type { PostServices } from '../post-services'
import type { PostingRoute } from '../posting-route'
import { PublishRequestReader } from './publish-request-reader'

const ACCEPTED = 202

/**
 * Answers requests to publish a group, and tells the page how far each has come.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class PublishController {
  readonly routes: readonly PostingRoute[] = [
    {
      method: 'POST',
      path: /^\/api\/posts\/(\d+)\/publish$/,
      answerFn: (request, [postId]) => this.publish(request, Number(postId)),
    },
    {
      method: 'POST',
      path: /^\/api\/posts\/(\d+)\/check$/,
      answerFn: (_, [postId]) => this.check(Number(postId)),
    },
    { method: 'GET', path: /^\/api\/deliveries$/, answerFn: () => this.listDeliveries() },
  ]

  constructor(private readonly services: PostServices) {}

  /** Answers once the attempt is saved. The rest goes on without the page. */
  private async publish(request: Request, postId: number): Promise<Response> {
    await this.services.publisher.publish(postId, await PublishRequestReader.read(request))
    this.services.queue.remove(postId)
    return Response.json(this.readView(), { status: ACCEPTED })
  }

  private async check(postId: number): Promise<Response> {
    await this.services.checker.check(postId)
    return Response.json(this.readView())
  }

  /** One for each post that was sent and is not published. */
  private listDeliveries(): Promise<Response> {
    const deliveries = this.services.deliveries.listDeliveries().flatMap((delivery) => {
      const view = DeliveryViewBuilder.build(delivery)
      return view === null ? [] : [{ postId: delivery.postId, delivery: view }]
    })
    return Promise.resolve(Response.json(deliveries satisfies GroupDelivery[]))
  }

  private readView(): PostsView {
    return this.services.viewReader.read()
  }
}
