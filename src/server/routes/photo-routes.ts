import type { ImageSize } from '../../wire/models/image-size'
import type { PhotoMark } from '../../wire/models/photo-mark'
import { BadRequest } from './bad-request'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

const MARKS: readonly PhotoMark[] = ['picked', 'culled', 'to-archive', 'none']
const HEADERS_PASSED_ON = ['content-type', 'cache-control']

/** Marking single photos, and reading their images. */
export class PhotoRoutes {
  readonly routes: readonly Route[] = [
    {
      method: 'PUT',
      path: /^\/api\/marks\/([^/]+)$/,
      answerFn: (request, id) => this.setMark(request, id),
    },
    {
      method: 'POST',
      path: /^\/api\/looked-at$/,
      answerFn: (request) => this.markLookedAt(request),
    },
    { method: 'POST', path: /^\/api\/restore$/, answerFn: (request) => this.restore(request) },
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

  private async markLookedAt(request: Request): Promise<Response> {
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    await this.services.lookedAtRepository.add(RequestIds.checkAll(photoIds))
    return new Response(null, { status: 204 })
  }

  private async restore(request: Request): Promise<Response> {
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    await this.services.photoTrasher.restore(RequestIds.checkAll(photoIds))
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
