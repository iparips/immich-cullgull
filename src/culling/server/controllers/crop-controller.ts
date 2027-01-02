import type { CropRequest } from '../../wire/models/crops/crop-requests'
import { CropBodies } from './crop-bodies'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

/**
 * Answers requests on how a crop starts, to save it, and to take it back.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads, writes
 */
export class CropController {
  readonly routes: readonly Route[] = [
    { method: 'GET', path: /^\/api\/crops\/([^/]+)$/, answerFn: (_, id) => this.readStart(id) },
    {
      method: 'POST',
      path: /^\/api\/crops\/([^/]+)$/,
      answerFn: (request, id) => this.save(request, id),
    },
    {
      method: 'POST',
      path: /^\/api\/crops\/([^/]+)\/undo$/,
      answerFn: (request, id) => this.undo(request, id),
    },
  ]

  constructor(private readonly services: ApiServices) {}

  private async readStart(id: string): Promise<Response> {
    return Response.json(await this.services.cropService.readStart(RequestIds.check(id)))
  }

  private async save(request: Request, id: string): Promise<Response> {
    const photoId = RequestIds.check(id)
    const crop = CropBodies.checkRequest(await RequestIds.readBody<CropRequest>(request))
    return Response.json(await this.services.cropService.save(photoId, crop))
  }

  private async undo(request: Request, id: string): Promise<Response> {
    const photoId = RequestIds.check(id)
    const body = await RequestIds.readBody<Record<'kind' | 'edits' | 'original', unknown>>(request)
    const undone = await this.services.cropService.undo(photoId, CropBodies.checkUndo(body))
    return Response.json(undone)
  }
}
