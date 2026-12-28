import { ImmichError } from '../immich'
import { MistralError } from '../mistral'
import type { AlbumAddOutcome } from '../wire/models/album-adds/album-add-outcome'
import type { MoveOutcome } from '../wire/models/move-outcome'
import type { WeeklyPicks } from '../wire/models/weekly-picks'
import type { ApiRoutes } from './routes/api-routes'
import type { RequestGuard } from './request-guard'
import type { StaticFiles } from './static-files'
import { MoveRefusal } from './moves/move-refusal'
import { WEEKLY_PICKS_PATH } from './routes/weekly-picks-routes'

const MOVE_PATH = /^\/api\/albums\/([^/]+)\/(?:apply-marks|archive)$/
const ADD_PATH = /^\/api\/albums(?:\/[^/]+\/photos)?$/
const CLIENT_CLOSED_REQUEST = 499

export type Logger = Pick<Console, 'info' | 'warn' | 'error'>

/** Everything the server logs, bar its start, is logged here. */
export class PageServer {
  constructor(
    private readonly guard: RequestGuard,
    private readonly routes: ApiRoutes,
    private readonly files: StaticFiles,
    private readonly logger: Logger,
  ) {}

  async handle(request: Request): Promise<Response> {
    const refusal = this.guard.findRefusalReason(request)
    if (refusal !== null) return this.refuse(request, 403, refusal)
    try {
      return await this.answer(request)
    } catch (error) {
      return this.answerError(request, error)
    }
  }

  private async answer(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url)
    const answer = await this.routes.handle(request)
    if (!answer) {
      return (await this.files.read(pathname)) ?? PageServer.buildError(404, 'Not found.')
    }
    const albumId = MOVE_PATH.exec(pathname)?.[1]
    if (albumId && answer.ok) await this.logMove(albumId, answer.clone())
    if (PageServer.isAdd(request) && answer.ok) {
      this.logAdd((await answer.clone().json()) as AlbumAddOutcome)
    }
    if (pathname === WEEKLY_PICKS_PATH && answer.ok) await this.logPicks(answer.clone())
    return answer
  }

  private async logMove(albumId: string, answer: Response): Promise<void> {
    const outcome = (await answer.json()) as MoveOutcome
    const { trashedIds, archivedIds, keptIds, failure } = outcome
    const moved = `trashed ${trashedIds.length}, archived ${archivedIds.length}`
    const counts = `album ${albumId}, ${moved}, kept ${keptIds.length}`
    if (failure === null) this.logger.info(`Moved: ${counts}`)
    else this.logger.error(`Move stopped: ${counts}, cause: ${failure}`)
  }

  private logAdd(outcome: AlbumAddOutcome): void {
    const { albumId, addedCount, alreadyInCount, refusals, rememberFailure } = outcome
    const refusedCount = refusals.reduce((sum, { count }) => sum + count, 0)
    const counts = `added ${addedCount}, already in ${alreadyInCount}, refused ${refusedCount}`
    this.logger.info(`Added: album ${albumId}, ${counts}`)
    if (rememberFailure !== null) this.logger.warn(`Last album not saved: ${rememberFailure}`)
  }

  private async logPicks(answer: Response): Promise<void> {
    const weeklyPicks = (await answer.json()) as WeeklyPicks
    const { picks, quotes, nothingFoundIds, unusableIds, isMerged } = weeklyPicks
    const readIds = [...picks, ...quotes].flatMap(({ photoIds }) => photoIds)
    const sentCount = readIds.length + nothingFoundIds.length + unusableIds.length
    const found = `${sentCount} screenshots, ${picks.length} picks, ${quotes.length} quotes`
    const rest = `${nothingFoundIds.length} with nothing found, ${unusableIds.length} unusable`
    const line = `Weekly picks read: ${found}, ${rest}${isMerged ? '' : ', repeats not merged'}`
    if (unusableIds.length === 0 && isMerged) this.logger.info(line)
    else this.logger.warn(line)
  }

  private answerError(request: Request, error: unknown): Response {
    if (request.signal.aborted) return new Response(null, { status: CLIENT_CLOSED_REQUEST })
    if (error instanceof MoveRefusal) return this.refuse(request, 409, error.message)
    if (error instanceof ImmichError) {
      const call = PageServer.describeCall(request)
      this.logger.error(`Immich call failed: ${call}, status ${error.status}: ${error.message}`)
      return PageServer.buildError(502, error.message)
    }
    if (error instanceof MistralError) {
      const call = PageServer.describeCall(request)
      this.logger.error(`Mistral call failed: ${call}, status ${error.status}: ${error.message}`)
      return PageServer.buildError(502, error.message)
    }
    this.logger.error(`Unexpected error: ${PageServer.describeCall(request)}`, error)
    return PageServer.buildError(500, 'Something went wrong. The server log has the details.')
  }

  private refuse(request: Request, status: number, reason: string): Response {
    this.logger.warn(`Refused: ${PageServer.describeCall(request)}, ${reason}`)
    return PageServer.buildError(status, reason)
  }

  /** GET /api/albums shares its path with making an album. */
  private static isAdd({ method, url }: Request): boolean {
    return method === 'POST' && ADD_PATH.test(new URL(url).pathname)
  }

  private static describeCall(request: Request): string {
    return `${request.method} ${new URL(request.url).pathname}`
  }

  private static buildError(status: number, message: string): Response {
    return Response.json({ message }, { status })
  }
}
