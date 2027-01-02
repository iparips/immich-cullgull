import type { RefreshOutcome } from '../../groups/models/refresh-outcome'
import { PostingRefusal } from '../../models/posting-refusal'
import type { PostsView } from '../../wire/models/posts-view'
import type { PostServices } from './post-services'
import type { PostingRoute } from './posting-route'
import { RequestTexts } from './request-texts'

const NO_CONTENT = 204

/**
 * Answers requests on the album, its groups and their text.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Prepared pictures folder: reads, writes
 */
export class PostController {
  readonly routes: readonly PostingRoute[] = [
    { method: 'GET', path: /^\/api\/albums$/, answerFn: () => this.listAlbums() },
    { method: 'GET', path: /^\/api\/posts$/, answerFn: () => this.readPosts() },
    { method: 'PUT', path: /^\/api\/album$/, answerFn: (request) => this.chooseAlbum(request) },
    { method: 'POST', path: /^\/api\/refresh$/, answerFn: () => this.refresh() },
    {
      method: 'PUT',
      path: /^\/api\/posts\/(\d+)\/caption$/,
      answerFn: (request, [postId]) => this.saveCaption(request, Number(postId)),
    },
    {
      method: 'PUT',
      path: /^\/api\/posts\/(\d+)\/photos\/([^/]+)\/alt-text$/,
      answerFn: (request, [postId, assetId]) => this.saveAltText(request, Number(postId), assetId),
    },
    {
      method: 'PUT',
      path: /^\/api\/posts\/(\d+)\/order$/,
      answerFn: (request, [postId]) => this.saveOrder(request, Number(postId)),
    },
  ]

  constructor(private readonly services: PostServices) {}

  private async listAlbums(): Promise<Response> {
    return Response.json(await this.services.albumReader.listAlbums())
  }

  private readPosts(): Promise<Response> {
    return Promise.resolve(Response.json(this.services.viewReader.read() satisfies PostsView))
  }

  private async chooseAlbum(request: Request): Promise<Response> {
    const { id, name } = await RequestTexts.read(request, 'id', 'name')
    return this.answerRefreshed(await this.services.refresher.choose({ id, name }))
  }

  private async refresh(): Promise<Response> {
    return this.answerRefreshed(await this.services.refresher.refresh())
  }

  private async answerRefreshed(outcome: RefreshOutcome): Promise<Response> {
    const { groupCount, photoCount, limitsError } = outcome
    const { logger, viewReader, preparedRepository } = this.services
    logger.info(`Album read: ${groupCount} groups, ${photoCount} photos`)
    if (limitsError) logger.warn(`Limits not read: status ${limitsError.status}`)
    await preparedRepository.deleteAllBut(viewReader.listKeys())
    return Response.json(viewReader.read(limitsError !== null) satisfies PostsView)
  }

  private async saveCaption(request: Request, postId: number): Promise<Response> {
    const { caption } = await RequestTexts.read(request, 'caption')
    this.refuseLocked(postId)
    this.services.texts.saveTyped(postId, null, caption)
    this.services.queue.markEdited(postId)
    return new Response(null, { status: NO_CONTENT })
  }

  private async saveAltText(request: Request, postId: number, assetId: string): Promise<Response> {
    const { altText } = await RequestTexts.read(request, 'altText')
    this.refuseLocked(postId)
    this.services.texts.saveTyped(postId, assetId, altText)
    this.services.queue.markEdited(postId)
    return new Response(null, { status: NO_CONTENT })
  }

  private async saveOrder(request: Request, postId: number): Promise<Response> {
    const assetIds = await RequestTexts.readList(request, 'assetIds')
    this.refuseLocked(postId)
    this.services.posts.saveOrder(postId, assetIds)
    this.services.queue.markEdited(postId)
    return this.readPosts()
  }

  /** Nothing may be awaited between this and the save, or a publish could begin in between. */
  private refuseLocked(postId: number): void {
    if (this.services.deliveries.isLocked(postId)) throw PostingRefusal.locked()
  }
}
