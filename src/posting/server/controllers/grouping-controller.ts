import { BadRequest } from '../../../shared/server'
import type { GroupChange } from '../../groups/models/group-change'
import type { GroupingAnswer } from '../../wire/models/grouping'
import type { PostServices } from './post-services'
import type { PostingRoute } from './posting-route'
import { RequestTexts } from './request-texts'
import { TaggingProblem } from './tagging-problem'

type ChangeFn = (postId: number, assetIds: readonly string[]) => Promise<GroupChange>

/**
 * Answers requests to make groups and change their photos, which writes tags to Immich. Mistral then
 * writes for what is new, without the page waiting.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class GroupingController {
  readonly routes: readonly PostingRoute[]

  constructor(private readonly services: PostServices) {
    const { groupChanger } = services
    this.routes = [
      {
        method: 'POST',
        path: /^\/api\/posts$/,
        answerFn: (request) => this.makeGroup(request),
      },
      this.buildRoute(/^\/api\/posts\/(\d+)\/photos$/, 'add', (postId, assetIds) =>
        this.addPhotos(postId, assetIds),
      ),
      this.buildRoute(/^\/api\/posts\/(\d+)\/undo$/, 'undo', (postId, assetIds) =>
        groupChanger.undoGrouping(postId, assetIds),
      ),
      this.buildRoute(/^\/api\/posts\/(\d+)\/take-out$/, 'take out', (postId, assetIds) =>
        groupChanger.takeOut(postId, assetIds),
      ),
    ]
  }

  private buildRoute(path: RegExp, action: string, changeFn: ChangeFn): PostingRoute {
    return {
      method: 'POST',
      path,
      answerFn: async (request, [postId]) => {
        const assetIds = await GroupingController.readAssetIds(request)
        return this.answer(action, await changeFn(Number(postId), assetIds))
      },
    }
  }

  private async makeGroup(request: Request): Promise<Response> {
    // A body can be read once.
    const { title, slug } = await RequestTexts.read(request.clone(), 'title', 'slug')
    const assetIds = await GroupingController.readAssetIds(request)
    const { groupChanger, drafter } = this.services
    const change = await groupChanger.makeGroup({ title, slug }, assetIds)
    if (change.outcome.failure === null) void drafter.draftMade(change.postId)
    return this.answer('make', change)
  }

  private async addPhotos(postId: number, assetIds: readonly string[]): Promise<GroupChange> {
    const { groupChanger, drafter } = this.services
    const change = await groupChanger.addPhotos(postId, assetIds)
    const { failure, tagChange } = change.outcome
    if (failure === null) void drafter.draftAdded(postId, tagChange.changedIds)
    return change
  }

  /** 200 even when Immich failed, since the page needs the new view either way. */
  private answer(action: string, { postId, outcome }: GroupChange): Response {
    this.logChange(action, { postId, outcome })
    const { changedIds, refusals } = outcome.tagChange
    const refusedNames = refusals.map(
      ({ photoId }) => this.services.albumPhotos.findPhoto(photoId)?.fileName ?? photoId,
    )
    const problem = TaggingProblem.describe(outcome, refusedNames)
    const view = this.services.viewReader.read()
    return Response.json({ view, postId, changedIds, problem } satisfies GroupingAnswer)
  }

  private logChange(action: string, { postId, outcome }: GroupChange): void {
    const { logger } = this.services
    const { tagChange, failure, isAlbumRead } = outcome
    const counts = `${tagChange.changedIds.length} photos, ${tagChange.refusals.length} refused`
    if (failure === null) logger.info(`Tags changed: ${action}, post ${postId}, ${counts}`)
    else logger.warn(`Tags not changed: post ${postId}, status ${failure.status}`)
    if (!isAlbumRead) logger.warn(`Album not read after a change: post ${postId}`)
  }

  private static async readAssetIds(request: Request): Promise<readonly string[]> {
    const assetIds = await RequestTexts.readList(request, 'assetIds')
    if (assetIds.length === 0) throw new BadRequest('The request names no photo.')
    return assetIds
  }
}
