import type { PostingRoute } from './posting-route'

/**
 * Hands each API request of the Posts page to the route that answers it.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class PostingRouter {
  constructor(private readonly routes: readonly PostingRoute[]) {}

  /** Null when no route matches. */
  async handle(request: Request): Promise<Response | null> {
    const { pathname } = new URL(request.url)
    const routes = this.routes.filter(({ method }) => method === request.method)
    const route = routes.find(({ path }) => path.test(pathname))
    if (!route) return null
    const [, ...params] = route.path.exec(pathname) ?? []
    return route.answerFn(request, params)
  }
}
