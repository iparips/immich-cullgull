import type { NamedAlbum } from '../../shared/wire/models/album-summary'
import type { LimitsRefresher } from '../accounts'
import type { AlbumGroups } from '../immich/models/album-groups'
import type { AlbumImporter } from './album-importer'
import { RefreshOutcome } from './models/refresh-outcome'

/**
 * Reads the album again, then the server's limits.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 */
export class GroupRefresher {
  constructor(
    private readonly importer: AlbumImporter,
    private readonly limits: LimitsRefresher,
  ) {}

  /** Chooses the album, once Immich has been read. */
  async choose(album: NamedAlbum): Promise<RefreshOutcome> {
    return this.refreshLimits(await this.importer.importAlbum(album))
  }

  /** Throws PostingRefusal when no album is chosen. */
  async refresh(): Promise<RefreshOutcome> {
    return this.refreshLimits(await this.importer.importChosen())
  }

  private async refreshLimits({ groups }: AlbumGroups): Promise<RefreshOutcome> {
    const photoCount = groups.reduce((count, { photos }) => count + photos.length, 0)
    return new RefreshOutcome(groups.length, photoCount, await this.limits.refresh())
  }
}
