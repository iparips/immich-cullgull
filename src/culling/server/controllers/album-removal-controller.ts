import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

/**
 * Answers requests to take photos out of an album, and to put them back.
 *
 * Externals:
 * - Immich API: writes
 */
export class AlbumRemovalController {
  readonly routes: readonly Route[] = [
    {
      method: 'POST',
      path: /^\/api\/albums\/([^/]+)\/remove-photos$/,
      answerFn: (request, id) => this.remove(request, id),
    },
    {
      method: 'POST',
      path: /^\/api\/albums\/([^/]+)\/put-back-photos$/,
      answerFn: (request, id) => this.putBack(request, id),
    },
  ]

  constructor(private readonly services: ApiServices) {}

  private async remove(request: Request, id: string): Promise<Response> {
    const { albumId, photoIds } = await AlbumRemovalController.readIds(request, id)
    const outcome = await this.services.albumRemover.remove(albumId, photoIds)
    return Response.json(outcome)
  }

  private async putBack(request: Request, id: string): Promise<Response> {
    const { albumId, photoIds } = await AlbumRemovalController.readIds(request, id)
    const outcome = await this.services.albumRemover.putBack(albumId, photoIds)
    return Response.json(outcome)
  }

  private static async readIds(request: Request, id: string) {
    const albumId = RequestIds.check(id)
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    return { albumId, photoIds: RequestIds.checkAll(photoIds) }
  }
}
