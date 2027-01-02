import type { SentScreenshot, WeeklyPicksRequest } from '../../wire/models/weekly-picks'
import { BadRequest } from '../../../shared/server'
import { RequestIds } from './request-ids'
import type { ApiServices, Route } from './route'

export const WEEKLY_PICKS_PATH = '/api/weekly-picks'

/**
 * Answers requests to read screenshots into picks.
 *
 * Externals:
 * - Immich API: reads
 * - Mistral API: reads
 */
export class WeeklyPicksController {
  readonly routes: readonly Route[] = [
    {
      method: 'POST',
      path: new RegExp(`^${WEEKLY_PICKS_PATH}$`),
      answerFn: (request) => this.readWeeklyPicks(request),
    },
  ]

  constructor(private readonly services: ApiServices) {}

  private async readWeeklyPicks(request: Request): Promise<Response> {
    const { weeklyPicksReader } = this.services
    if (!weeklyPicksReader) {
      throw new BadRequest('MISTRAL_API_KEY is missing. Add it to .env, then start the page again.')
    }
    const { screenshots } = await RequestIds.readBody<WeeklyPicksRequest>(request)
    const checked = WeeklyPicksController.checkScreenshots(screenshots)
    return Response.json(await weeklyPicksReader.read(checked, request.signal))
  }

  private static checkScreenshots(screenshots: unknown): SentScreenshot[] {
    if (!Array.isArray(screenshots)) {
      throw new BadRequest('The request needs a list of screenshots.')
    }
    return screenshots.map((screenshot: Partial<SentScreenshot> | null) => ({
      id: RequestIds.check(screenshot?.id),
      isEdited: screenshot?.isEdited === true,
    }))
  }
}
