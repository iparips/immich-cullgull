import type { NamedAlbum } from '../../shared/wire/models/album-summary'
import type { LimitsRefresher } from '../accounts'
import type { GroupReader } from '../immich'
import { PostingRefusal } from '../models/posting-refusal'
import type { AlbumChoiceRepository } from './album-choice-repository'
import { AlbumChoice } from './models/album-choice'
import { RefreshOutcome } from './models/refresh-outcome'
import type { PostRepository } from './post-repository'

export interface GroupStores {
  posts: PostRepository
  choices: AlbumChoiceRepository
}

export class GroupRefresher {
  constructor(
    private readonly reader: GroupReader,
    private readonly limits: LimitsRefresher,
    private readonly stores: GroupStores,
    private readonly nowFn: () => number,
  ) {}

  /** Chooses the album, once Immich has been read. */
  async choose(album: NamedAlbum): Promise<RefreshOutcome> {
    const { groups, strayTags } = await this.reader.readGroups(album.id)
    this.stores.posts.saveFound(groups)
    this.stores.choices.save(
      new AlbumChoice(album, new Date(this.nowFn()).toISOString(), strayTags),
    )
    const photoCount = groups.reduce((count, { photos }) => count + photos.length, 0)
    return new RefreshOutcome(groups.length, photoCount, await this.limits.refresh())
  }

  /** Throws PostingRefusal when no album is chosen. */
  async refresh(): Promise<RefreshOutcome> {
    const choice = this.stores.choices.find()
    if (choice === null) throw new PostingRefusal('Choose an album first.')
    return this.choose(choice.album)
  }
}
