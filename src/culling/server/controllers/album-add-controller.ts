import type { AddableAlbums } from '../../wire/models/album-adds/addable-albums'
import { BadRequest } from '../../../shared/server'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

/**
 * Answers requests to list the albums photos can go into, and to add to one.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads, writes
 */
export class AlbumAddController {
  readonly routes: readonly Route[] = [
    { method: 'GET', path: /^\/api\/addable-albums$/, answerFn: () => this.listAddable() },
    {
      method: 'POST',
      path: /^\/api\/albums\/([^/]+)\/photos$/,
      answerFn: (request, id) => this.addToAlbum(request, id),
    },
    {
      method: 'POST',
      path: /^\/api\/albums$/,
      answerFn: (request) => this.addToNewAlbum(request),
    },
  ]

  constructor(private readonly services: ApiServices) {}

  private async listAddable(): Promise<Response> {
    const [albums, recentAlbumIds] = await Promise.all([
      this.services.addableAlbumReader.listAddable(),
      this.services.recentAlbumRepository.read(),
    ])
    return Response.json({ albums, recentAlbumIds } satisfies AddableAlbums)
  }

  private async addToAlbum(request: Request, id: string): Promise<Response> {
    const albumId = RequestIds.check(id)
    const { photoIds } = await RequestIds.readBody<{ photoIds: string[] }>(request)
    const checkedIds = RequestIds.checkAll(photoIds)
    return Response.json(await this.services.albumAdder.addToAlbum(albumId, checkedIds))
  }

  private async addToNewAlbum(request: Request): Promise<Response> {
    const body = await RequestIds.readBody<{ name: string; photoIds: string[] }>(request)
    const name = AlbumAddController.checkName(body.name)
    const checkedIds = RequestIds.checkAll(body.photoIds)
    return Response.json(await this.services.albumAdder.addToNewAlbum(name, checkedIds))
  }

  private static checkName(name: unknown): string {
    const trimmed = typeof name === 'string' ? name.trim() : ''
    if (trimmed === '') throw new BadRequest('A new album needs a name.')
    return trimmed
  }
}
