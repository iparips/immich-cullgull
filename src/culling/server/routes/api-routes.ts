import type { ImageSize } from '../../../shared/wire/models/image-size'
import { AlbumAddRoutes } from './album-add-routes'
import { AlbumRemovalRoutes } from './album-removal-routes'
import { AlbumRoutes } from './album-routes'
import { BadRequest } from '../../../shared/server'
import { CropRoutes } from './crop-routes'
import { PhotoRoutes } from './photo-routes'
import type { ApiServices, Route } from './route'
import { WeeklyPicksRoutes } from './weekly-picks-routes'

/**
 * Hands each API request of the culling page to the route that answers it.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
 * - State folder: reads, writes
 */
export class ApiRoutes {
  private readonly routes: readonly Route[]

  constructor(services: ApiServices) {
    this.routes = [
      ...new AlbumRoutes(services).routes,
      ...new PhotoRoutes(services).routes,
      ...new AlbumAddRoutes(services).routes,
      ...new AlbumRemovalRoutes(services).routes,
      ...new WeeklyPicksRoutes(services).routes,
      ...new CropRoutes(services).routes,
    ]
  }

  /** Null when no route matches. */
  async handle(request: Request): Promise<Response | null> {
    const { pathname } = new URL(request.url)
    const route = this.routes.find(
      ({ method, path }) => method === request.method && path.test(pathname),
    )
    if (!route) return null
    const [, id, size] = route.path.exec(pathname) ?? []
    return route
      .answerFn(request, id, size as ImageSize)
      .catch((error: unknown) => ApiRoutes.answerBadRequest(error))
  }

  private static answerBadRequest(error: unknown): Response {
    if (!(error instanceof BadRequest)) throw error
    return Response.json({ message: error.message }, { status: 400 })
  }
}
