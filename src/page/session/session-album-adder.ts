import type { PageApi } from '../../page-api'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { AlbumAddReport } from './album-add-report'
import type { CullSessionRepository } from './cull-session-repository'

/** Adds while photos move too, since the two change nothing of each other's. */
export class SessionAlbumAdder {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  async addToAlbum(
    photoIds: readonly string[],
    { id, name }: Pick<AlbumSummary, 'id' | 'name'>,
  ): Promise<void> {
    this.sessionRepository.change({ message: null })
    try {
      const outcome = await this.api.addToAlbum(id, photoIds)
      this.sessionRepository.addAlbumName(outcome.inAlbumIds, name)
      this.sessionRepository.addToMessage(AlbumAddReport.describe(name, outcome))
    } catch (error) {
      const message = `The photos were not added to "${name}". ${(error as Error).message}`
      this.sessionRepository.addToMessage(message)
    }
  }
}
