import type { ImageSize } from '../../../shared/wire/models/image-size'
import { AlbumAddController } from './album-add-controller'
import { AlbumRemovalController } from './album-removal-controller'
import { AlbumController } from './album-controller'
import { BadRequest } from '../../../shared/server'
import { CropController } from './crop-controller'
import { PhotoController } from './photo-controller'
import type { ApiServices, Route } from './route'
import { WeeklyPicksController } from './weekly-picks-controller'

/**
 * Hands each API request of the culling page to the route that answers it.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
 * - State folder: reads, writes
 */
export class ApiRouter {
  private readonly routes: readonly Route[]

  constructor(services: ApiServices) {
    this.routes = [
      ...new AlbumController(services).routes,
      ...new PhotoController(services).routes,
      ...new AlbumAddController(services).routes,
      ...new AlbumRemovalController(services).routes,
      ...new WeeklyPicksController(services).routes,
      ...new CropController(services).routes,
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
      .catch((error: unknown) => ApiRouter.answerBadRequest(error))
  }

  private static answerBadRequest(error: unknown): Response {
    if (!(error instanceof BadRequest)) throw error
    return Response.json({ message: error.message }, { status: 400 })
  }
}
