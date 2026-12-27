import { NO_ALBUM_ID } from '../../wire/models/no-album'
import { BadRequest } from './bad-request'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

/** Checks every ID before it goes into an Immich path, so a crafted one cannot reach another. */
export class RequestIds {
  static check(id: unknown): string {
    if (typeof id === 'string' && UUID.test(id)) return id
    throw new BadRequest('An ID in the request is not valid.')
  }

  static checkAlbum(id: unknown): string {
    return id === NO_ALBUM_ID ? NO_ALBUM_ID : RequestIds.check(id)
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
