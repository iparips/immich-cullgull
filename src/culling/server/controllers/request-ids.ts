import { TIMELINE_ID } from '../../../shared/wire/models/timeline'
import { BadRequest } from '../../../shared/server'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

/** Checks every ID before it goes into an Immich path, so a crafted one cannot reach another. */
export class RequestIds {
  static check(id: unknown): string {
    if (typeof id === 'string' && UUID.test(id)) return id
    throw new BadRequest('An ID in the request is not valid.')
  }

  static checkAlbum(id: unknown): string {
    return id === TIMELINE_ID ? TIMELINE_ID : RequestIds.check(id)
  }

  static checkAll(ids: unknown): string[] {
    if (Array.isArray(ids)) return ids.map((id) => RequestIds.check(id))
    throw new BadRequest('The request needs a list of photo IDs.')
  }

  static async readBody<T>(request: Request): Promise<Partial<Record<keyof T, unknown>>> {
    const body: unknown = await request.json().catch(() => null)
    if (body !== null && typeof body === 'object') return body
    throw new BadRequest('The request body is not valid.')
  }
}
