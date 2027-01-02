import { PostingTimesReader } from '../../../settings'
import type { PostsView } from '../../../wire/models/posts-view'
import type { PostServices } from '../post-services'
import type { PostingRoute } from '../posting-route'

/**
 * Answers the request to change the posting times.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class PostingTimesController {
  readonly routes: readonly PostingRoute[] = [
    { method: 'PUT', path: /^\/api\/posting-times$/, answerFn: (request) => this.save(request) },
  ]

  constructor(private readonly services: PostServices) {}

  private async save(request: Request): Promise<Response> {
    const { postingTimes, queueSwitch, viewReader } = this.services
    postingTimes.save(PostingTimesReader.read(await request.json().catch(() => null)))
    queueSwitch.restart()
    return Response.json(viewReader.read() satisfies PostsView)
  }
}
