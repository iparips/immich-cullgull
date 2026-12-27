import type { AlbumReader, AssetTrasher, ImageReader } from '../immich'
import type { PhotoIdRepository } from '../photo-ids'
import type { AlbumContents } from '../wire/models/album-contents'
import type { ImageSize } from '../wire/models/image-size'
import type { TrashRequest } from '../wire/models/trash-request'
import { BadRequest } from './bad-request'
import type { KeeperRepository } from './keeper-repository'
import { RequestIds } from './request-ids'
import type { RestTrasher } from './rest-trasher'

const HEADERS_PASSED_ON = ['content-type', 'cache-control']

interface ApiServices {
  albumReader: AlbumReader
  keeperRepository: KeeperRepository
  assetTrasher: AssetTrasher
  imageReader: ImageReader
  lookedAtRepository: PhotoIdRepository
  restTrasher: RestTrasher
  fullSizePixelBudget: number
}

interface Route {
  method: string
  path: RegExp
  answerFn: (request: Request, id: string, size: ImageSize) => Promise<Response>
}

export class ApiRoutes {
  private readonly routes: readonly Route[] = [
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
    { method: 'PUT', path: /^\/api\/picks\/([^/]+)$/, answerFn: (_, id) => this.pick(id) },
    { method: 'DELETE', path: /^\/api\/picks\/([^/]+)$/, answerFn: (_, id) => this.unpick(id) },
    {
      method: 'POST',
      path: /^\/api\/looked-at$/,
      answerFn: (request) => this.markLookedAt(request),
    },
    {
      method: 'GET',
      path: /^\/api\/photos\/([^/]+)\/(thumbnail|preview|full-size)$/,
      answerFn: (request, id, size) => this.readImage(request, id, size),
    },
  ]

  constructor(private readonly services: ApiServices) {}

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

  private async listAlbums(): Promise<Response> {
    return Response.json(await this.services.albumReader.listAlbums())
  }

  private async readAlbum(id: string): Promise<Response> {
    const albumId = RequestIds.check(id)
    const [photos, pickedIds, allLookedAtIds, isTrashOn] = await Promise.all([
      this.services.albumReader.readPhotos(albumId),
      this.services.keeperRepository.readPickedIds(albumId),
      this.services.lookedAtRepository.readAll(),
      this.services.assetTrasher.isTrashOn(),
    ])
    const lookedAtIds = photos.map((photo) => photo.id).filter((id) => allLookedAtIds.has(id))
    const { fullSizePixelBudget } = this.services
    const contents = { photos, pickedIds, lookedAtIds, isTrashOn, fullSizePixelBudget }
    return Response.json(contents satisfies AlbumContents)
  }

  private async readOtherAlbumNames(id: string): Promise<Response> {
    return Response.json(await this.services.albumReader.readOtherAlbumNames(RequestIds.check(id)))
  }

  private async trash(request: Request, id: string): Promise<Response> {
    const albumId = RequestIds.check(id)
    const body = await RequestIds.readBody<TrashRequest>(request)
    const outcome = await this.services.restTrasher.trash(albumId, {
      photoIds: RequestIds.checkAll(body.photoIds),
      keeperIds: RequestIds.checkAll(body.keeperIds),
    })
    return Response.json(outcome)
  }

  private async pick(id: string): Promise<Response> {
    await this.services.keeperRepository.pick(RequestIds.check(id))
    return new Response(null, { status: 204 })
  }

  private async unpick(id: string): Promise<Response> {
    await this.services.keeperRepository.unpick(RequestIds.check(id))
    return new Response(null, { status: 204 })
  }

  private async markLookedAt(request: Request): Promise<Response> {
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    await this.services.lookedAtRepository.add(RequestIds.checkAll(photoIds))
    return new Response(null, { status: 204 })
  }

  private async readImage(request: Request, id: string, size: ImageSize): Promise<Response> {
    const isEdited = new URL(request.url).searchParams.get('edited') === '1'
    const photoId = RequestIds.check(id)
    const image = await this.services.imageReader.readImage(photoId, size, isEdited, request.signal)
    const headers = [...image.headers].filter(([name]) => HEADERS_PASSED_ON.includes(name))
    return new Response(image.body, { headers })
  }

  private static answerBadRequest(error: unknown): Response {
    if (!(error instanceof BadRequest)) throw error
    return Response.json({ message: error.message }, { status: 400 })
  }
}
