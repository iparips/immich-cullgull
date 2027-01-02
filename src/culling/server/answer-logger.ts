import type { AlbumAddOutcome, PhotoRefusal } from '../wire/models/album-adds/album-add-outcome'
import type { AlbumChangeOutcome } from '../wire/models/album-adds/album-change-outcome'
import type { MoveOutcome } from '../wire/models/move-outcome'
import type { WeeklyPicks } from '../wire/models/weekly-picks'
import type { Logger } from '../../shared/server'
import { CropLogger } from './crops/crop-logger'
import { WEEKLY_PICKS_PATH } from './controllers/weekly-picks-controller'

const MOVE_PATH = /^\/api\/albums\/([^/]+)\/(?:apply-marks|archive)$/
const ADD_PATH = /^\/api\/albums(?:\/[^/]+\/photos)?$/
const CHANGE_PATH = /^\/api\/albums\/[^/]+\/(remove|put-back)-photos$/

/** Logs what the controllers did for the page, as counts. */
export class AnswerLogger {
  private readonly cropLogger: CropLogger

  constructor(private readonly logger: Logger) {
    this.cropLogger = new CropLogger(logger)
  }

  async log(request: Request, answer: Response): Promise<void> {
    if (!answer.ok) return
    const { pathname } = new URL(request.url)
    const albumId = MOVE_PATH.exec(pathname)?.[1]
    if (albumId) await this.logMove(albumId, answer.clone())
    if (AnswerLogger.isAdd(request)) {
      this.logAdd((await answer.clone().json()) as AlbumAddOutcome)
    }
    const change = CHANGE_PATH.exec(pathname)?.[1]
    if (change)
      this.logChange(change === 'remove', (await answer.clone().json()) as AlbumChangeOutcome)
    if (pathname === WEEKLY_PICKS_PATH) await this.logPicks(answer.clone())
    await this.cropLogger.log(request, answer)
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
    const refusedCount = AnswerLogger.sumCounts(refusals)
    const counts = `added ${addedCount}, already in ${alreadyInCount}, refused ${refusedCount}`
    this.logger.info(`Added: album ${albumId}, ${counts}`)
    if (rememberFailure !== null) this.logger.warn(`Last album not saved: ${rememberFailure}`)
  }

  private logChange(isRemoval: boolean, outcome: AlbumChangeOutcome): void {
    const { albumId, changedIds, unchangedIds, refusals, failure } = outcome
    if (failure !== null) {
      const refused = isRemoval ? 'Removal refused' : 'Put-back refused'
      return this.logger.error(`${refused}: album ${albumId}, cause: ${failure}`)
    }
    const changed = changedIds.length
    const unchanged = unchangedIds.length
    const refused = AnswerLogger.sumCounts(refusals)
    this.logger.info(
      isRemoval
        ? `Taken out: album ${albumId}, removed ${changed}, already out ${unchanged}, refused ${refused}`
        : `Put back: album ${albumId}, added ${changed}, already in ${unchanged}, refused ${refused}`,
    )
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

  private static sumCounts(refusals: readonly PhotoRefusal[]): number {
    return refusals.reduce((sum, { count }) => sum + count, 0)
  }

  /** GET /api/albums shares its path with making an album. */
  private static isAdd({ method, url }: Request): boolean {
    return method === 'POST' && ADD_PATH.test(new URL(url).pathname)
  }
}
