import type { PostingRoute } from './posting-route'

export class PostingRoutes {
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
