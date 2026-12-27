import type { AlbumContents } from '../../wire/models/album-contents'
import type { TrashRequest } from '../../wire/models/trash-request'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

/** Reading an album, and trashing its photos. */
export class AlbumRoutes {
  readonly routes: readonly Route[] = [
    { method: 'GET', path: /^\/api\/albums$/, answerFn: () => this.listAlbums() },
    { method: 'GET', path: /^\/api\/albums\/([^/]+)$/, answerFn: (_, id) => this.readAlbum(id) },
    {
      method: 'GET',
      path: /^\/api\/albums\/([^/]+)\/other-albums$/,
      answerFn: (_, id) => this.readOtherAlbumNames(id),
    },
    {
      method: 'POST',
      path: /^\/api\/albums\/([^/]+)\/trash$/,
      answerFn: (request, id) => this.trash(request, id),
    },
    {
      method: 'POST',
      path: /^\/api\/albums\/([^/]+)\/trash-culled$/,
      answerFn: (request, id) => this.trashCulled(request, id),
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
    const allArchivedIds = new Set(marks.archivedIds)
    const archivedIds = photoIds.filter((id) => allArchivedIds.has(id))
    const { fullSizePixelBudget } = this.services
    const contents = { photos, ...marks, archivedIds, lookedAtIds, isTrashOn, fullSizePixelBudget }
    return Response.json(contents satisfies AlbumContents)
  }

  private async readOtherAlbumNames(id: string): Promise<Response> {
    return Response.json(
      await this.services.albumReader.readOtherAlbumNames(RequestIds.checkAlbum(id)),
    )
  }

  private async trash(request: Request, id: string): Promise<Response> {
    const albumId = RequestIds.checkAlbum(id)
    const body = await RequestIds.readBody<TrashRequest>(request)
    const outcome = await this.services.restTrasher.trash(albumId, {
      photoIds: RequestIds.checkAll(body.photoIds),
      keeperIds: RequestIds.checkAll(body.keeperIds),
    })
    return Response.json(outcome)
  }

  private async trashCulled(request: Request, id: string): Promise<Response> {
    const albumId = RequestIds.checkAlbum(id)
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    const checkedIds = RequestIds.checkAll(photoIds)
    return Response.json(await this.services.restTrasher.trashCulled(albumId, checkedIds))
  }
}
