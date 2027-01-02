import { ConcurrencyLimiter } from '../../shared/concurrency'
import { ImmichError } from '../../shared/immich'
import { TagChange } from '../../shared/immich/models/tag-change'
import type { NamedAlbum } from '../../shared/wire/models/album-summary'
import type { GroupReader } from '../immich'
import type { AlbumGroups } from '../immich/models/album-groups'
import { PostingRefusal } from '../models/posting-refusal'
import { AlbumChoice } from './models/album-choice'
import type { GroupStores } from './models/group-stores'
import type { ImportListener } from './models/import-listener'
import { ImportAfterChange } from './models/import-after-change'

/**
 * Reads the album from Immich and saves it, one import at a time. Can make a change in Immich
 * first.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Posting database: reads, writes
 */
export class AlbumImporter {
  /** A slow import that overlapped a later one would save what it read before. */
  private readonly limiter = new ConcurrencyLimiter(1)

  constructor(
    private readonly reader: GroupReader,
    private readonly stores: GroupStores,
    private readonly nowFn: () => number,
    private readonly listener: ImportListener,
  ) {}

  /** Chooses the album, once Immich has been read. */
  importAlbum(album: NamedAlbum): Promise<AlbumGroups> {
    return this.limiter.run(() => this.readAndSave(album))
  }

  /** Throws PostingRefusal when no album is chosen. */
  importChosen(): Promise<AlbumGroups> {
    return this.limiter.run(() => this.readChosen())
  }

  /** Reads the album even when the change failed. Passes on any error that is not Immich's. */
  importAfter(changeFn: () => Promise<TagChange>): Promise<ImportAfterChange> {
    return this.limiter.run(async () => {
      const tagChange = await AlbumImporter.catchImmichError(changeFn())
      const albumGroups = await AlbumImporter.catchImmichError(this.readChosen())
      const isAlbumRead = !(albumGroups instanceof ImmichError)
      return tagChange instanceof ImmichError
        ? new ImportAfterChange(TagChange.buildEmpty(), tagChange, isAlbumRead)
        : new ImportAfterChange(tagChange, null, isAlbumRead)
    })
  }

  private async readChosen(): Promise<AlbumGroups> {
    const choice = this.stores.choices.find()
    if (choice === null) throw new PostingRefusal('Choose an album first.')
    return this.readAndSave(choice.album)
  }

  /** Nothing is awaited once the saving has begun, or a publish could begin in between. */
  private async readAndSave(album: NamedAlbum): Promise<AlbumGroups> {
    const albumGroups = await this.reader.readGroups(album.id)
    const readAt = new Date(this.nowFn()).toISOString()
    this.stores.posts.saveFound(albumGroups.groups)
    this.stores.albumPhotos.save(albumGroups.photos)
    this.stores.choices.save(new AlbumChoice(album, readAt, albumGroups.strayTags))
    this.listener.handleImported()
    return albumGroups
  }

  private static catchImmichError<T>(call: Promise<T>): Promise<T | ImmichError> {
    return call.catch((error: unknown) => {
      if (error instanceof ImmichError) return error
      throw error
    })
  }
}
