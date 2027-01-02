import { BadRequest } from '../../../shared/server'
import type { PostsView } from '../../wire/models/posts-view'
import type { PostServices } from './post-services'
import type { PostingRoute } from './posting-route'

/**
 * Answers requests to change what the user chose in Settings.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class SettingsController {
  readonly routes: readonly PostingRoute[] = [
    {
      method: 'PUT',
      path: /^\/api\/settings\/suggestions$/,
      answerFn: (request) => this.saveSuggestions(request),
    },
  ]

  constructor(private readonly services: PostServices) {}

  private async saveSuggestions(request: Request): Promise<Response> {
    const body = (await request.json().catch(() => null)) as { isOn?: unknown } | null
    if (typeof body?.isOn !== 'boolean') throw new BadRequest('The request has no isOn.')
    this.services.suggestionSettings.saveIsOn(body.isOn)
    return Response.json(this.services.viewReader.read() satisfies PostsView)
  }
}
