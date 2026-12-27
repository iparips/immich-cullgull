import type { ImageSize } from '../../wire/models/image-size'
import type { UndoRequest } from '../../wire/models/move-requests'
import type { PhotoMark } from '../../wire/models/photo-mark'
import { BadRequest } from './bad-request'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

const MARKS: readonly PhotoMark[] = ['picked', 'culled', 'to-archive', 'none']
const HEADERS_PASSED_ON = ['content-type', 'cache-control']

/** Marking photos, changing favourites, undoing a move, and reading images. */
export class PhotoRoutes {
  readonly routes: readonly Route[] = [
    {
      method: 'PUT',
      path: /^\/api\/marks\/([^/]+)$/,
      answerFn: (request, id) => this.setMark(request, id),
    },
    {
      method: 'PUT',
      path: /^\/api\/favourites\/([^/]+)$/,
      answerFn: (request, id) => this.setFavourite(request, id),
    },
    {
      method: 'POST',
      path: /^\/api\/looked-at$/,
      answerFn: (request) => this.markLookedAt(request),
    },
    { method: 'POST', path: /^\/api\/undo$/, answerFn: (request) => this.undo(request) },
    {
      method: 'GET',
      path: /^\/api\/photos\/([^/]+)\/(thumbnail|preview|full-size)$/,
      answerFn: (request, id, size) => this.readImage(request, id, size),
    },
  ]

  constructor(private readonly services: ApiServices) {}

  private async setMark(request: Request, id: string): Promise<Response> {
    const photoId = RequestIds.check(id)
    const { mark } = await RequestIds.readBody<{ mark: PhotoMark }>(request)
    const known = MARKS.find((candidate) => candidate === mark)
    if (!known) throw new BadRequest('The mark in the request is not valid.')
    await this.services.markRepository.setMark(photoId, known)
    return new Response(null, { status: 204 })
  }

  private async setFavourite(request: Request, id: string): Promise<Response> {
    const photoId = RequestIds.check(id)
    const { isFavourite } = await RequestIds.readBody<{ isFavourite: unknown }>(request)
    if (typeof isFavourite !== 'boolean') {
      throw new BadRequest('The favourite in the request is not valid.')
    }
    await this.services.favouriteRepository.setFavourite(photoId, isFavourite)
    return new Response(null, { status: 204 })
  }

  private async markLookedAt(request: Request): Promise<Response> {
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    await this.services.lookedAtRepository.add(RequestIds.checkAll(photoIds))
    return new Response(null, { status: 204 })
  }

  private async undo(request: Request): Promise<Response> {
    const body = await RequestIds.readBody<UndoRequest>(request)
    await this.services.moveUndoer.undo({
      trashedIds: RequestIds.checkAll(body.trashedIds),
      archivedIds: RequestIds.checkAll(body.archivedIds),
      culledIds: RequestIds.checkAll(body.culledIds),
      toArchiveIds: RequestIds.checkAll(body.toArchiveIds),
    })
    return new Response(null, { status: 204 })
  }

  private async readImage(request: Request, id: string, size: ImageSize): Promise<Response> {
    const isEdited = new URL(request.url).searchParams.get('edited') === '1'
    const photoId = RequestIds.check(id)
    const image = await this.services.imageReader.readImage(photoId, size, isEdited, request.signal)
    const headers = [...image.headers].filter(([name]) => HEADERS_PASSED_ON.includes(name))
    return new Response(image.body, { headers })
  }
}
