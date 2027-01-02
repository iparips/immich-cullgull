import type { Logger } from '../../shared/server'
import type { AccountRepository } from '../accounts'
import type { TrendingTagReader } from '../pixelfed'
import { DraftFailure } from './draft-failure'

/**
 * Finds the tags that are trending where a group will go.
 *
 * Externals:
 * - Pixelfed API: reads
 * - Posting database: reads
 * - Key file: reads
 */
export class TrendingTagFinder {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly reader: TrendingTagReader,
    private readonly logger: Logger,
  ) {}

  /** None when they cannot be read. Never throws. */
  async findTags(): Promise<string[]> {
    try {
      return await this.readTags()
    } catch (error) {
      this.logger.warn(`Trending tags not read: ${DraftFailure.describeForLog(error)}`)
      return []
    }
  }

  private async readTags(): Promise<string[]> {
    const session = await this.accounts.openSession()
    if (session === null) {
      this.logger.warn('Trending tags not read: no access')
      return []
    }
    const tags = await this.reader.readTags(session)
    this.logger.info(`Trending tags read: ${tags.join(', ')}`)
    return tags
  }
}
