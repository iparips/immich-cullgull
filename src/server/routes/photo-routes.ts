import type { ImageSize } from '../../wire/models/image-size'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

const HEADERS_PASSED_ON = ['content-type', 'cache-control']

/** Marking single photos, and reading their images. */
export class PhotoRoutes {
  readonly routes: readonly Route[] = [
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

  private async pick(id: string): Promise<Response> {
    await this.services.markRepository.pick(RequestIds.check(id))
    return new Response(null, { status: 204 })
  }

  private async unpick(id: string): Promise<Response> {
    await this.services.markRepository.unpick(RequestIds.check(id))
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
}
