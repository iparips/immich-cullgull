import {
  type AssetSearcher,
  ImmichError,
  type ImmichRequestSender,
  ScopeFilter,
} from '../../shared/immich'

/**
 * Moves photos into Immich's archive and out of it, and lists those in it. Its albums still show
 * them, and this page does not.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class ArchiveRepository {
  constructor(
    private readonly sender: ImmichRequestSender,
    private readonly searcher: AssetSearcher,
  ) {}

  async readArchivedIds(albumId: string): Promise<string[]> {
    const photos = await this.searcher.findPhotos({
      ...ScopeFilter.build(albumId),
      visibility: { eq: 'archive' },
    })
    return photos.map(({ id }) => id)
  }

  async archive(photoIds: string[]): Promise<void> {
    await this.setVisibility(photoIds, 'archive')
  }

  async unarchive(photoIds: string[]): Promise<void> {
    await this.setVisibility(photoIds, 'timeline')
  }

  /** Archives it and takes its favourite off, both or neither. */
  async retire(photoId: string): Promise<void> {
    await this.change({ ids: [photoId], visibility: 'archive', isFavorite: false })
  }

  /** Undoes retire. */
  async reinstate(photoId: string, isFavourite: boolean): Promise<void> {
    await this.change({ ids: [photoId], visibility: 'timeline', isFavorite: isFavourite })
  }

  private async change(changes: object): Promise<void> {
    await this.sender
      .sendJson('PATCH', '/api/assets', changes)
      .catch((error: unknown) =>
        ImmichError.throwExplained(error, { 403: 'The API key lacks asset.update.' }),
      )
  }

  /** Immich changes every photo or none. */
  private async setVisibility(photoIds: string[], visibility: 'archive' | 'timeline') {
    await this.sender.sendJson('PATCH', '/api/assets', { ids: photoIds, visibility })
  }
}
