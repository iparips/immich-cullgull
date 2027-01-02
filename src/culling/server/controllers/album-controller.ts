import type { AlbumContents } from '../../wire/models/album-contents'
import type { MarksRequest } from '../../wire/models/move-requests'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

/**
 * Answers requests to read an album, and to move its photos.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads
 */
export class AlbumController {
  readonly routes: readonly Route[] = [
    { method: 'GET', path: /^\/api\/albums$/, answerFn: () => this.listAlbums() },
    { method: 'GET', path: /^\/api\/albums\/([^/]+)$/, answerFn: (_, id) => this.readAlbum(id) },
    {
      method: 'GET',
      path: /^\/api\/albums\/([^/]+)\/other-albums$/,
      answerFn: (_, id) => this.readOtherAlbums(id),
    },
    {
      method: 'POST',
      path: /^\/api\/albums\/([^/]+)\/apply-marks$/,
      answerFn: (request, id) => this.applyMarks(request, id),
    },
    {
      method: 'POST',
      path: /^\/api\/albums\/([^/]+)\/archive$/,
      answerFn: (request, id) => this.archive(request, id),
    },
  ]

  constructor(private readonly services: ApiServices) {}

  private async listAlbums(): Promise<Response> {
    return Response.json(await this.services.albumReader.listAlbums())
  }

  private async readAlbum(id: string): Promise<Response> {
    const albumId = RequestIds.checkAlbum(id)
    const [photos, marks, allLookedAtIds, isTrashOn] = await Promise.all([
      this.services.albumReader.readPhotos(albumId),
      this.services.markRepository.readMarks(albumId),
      this.services.lookedAtRepository.readAll(),
      this.services.assetTrasher.isTrashOn(),
    ])
    const photoIds = photos.map((photo) => photo.id)
    const lookedAtIds = photoIds.filter((id) => allLookedAtIds.has(id))
    const { fullSizePixelBudget, weeklyPicksReader } = this.services
    const settings = { isTrashOn, hasMistralKey: weeklyPicksReader !== null, fullSizePixelBudget }
    const contents = { photos, ...marks, lookedAtIds, ...settings }
    return Response.json(contents satisfies AlbumContents)
  }

  private async readOtherAlbums(id: string): Promise<Response> {
    return Response.json(
      await this.services.otherAlbumsReader.readOtherAlbums(RequestIds.checkAlbum(id)),
    )
  }

  private async applyMarks(request: Request, id: string): Promise<Response> {
    const albumId = RequestIds.checkAlbum(id)
    const body = await RequestIds.readBody<MarksRequest>(request)
    const outcome = await this.services.photoMover.applyMarks(albumId, {
      trashIds: RequestIds.checkAll(body.trashIds),
      keeperIds: RequestIds.checkAll(body.keeperIds),
      // Left out by a page from before it was added, which then trashes only the culled.
      trashesUnpicked: body.trashesUnpicked === true,
    })
    return Response.json(outcome)
  }

  private async archive(request: Request, id: string): Promise<Response> {
    const albumId = RequestIds.checkAlbum(id)
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    const checkedIds = RequestIds.checkAll(photoIds)
    return Response.json(await this.services.photoMover.archive(albumId, checkedIds))
  }
}
