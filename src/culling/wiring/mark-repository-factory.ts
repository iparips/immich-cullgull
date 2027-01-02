import type { FavouriteRepository } from '../immich'
import { type AssetSearcher, type ImmichRequestSender, TagRepository } from '../../shared/immich'
import type { PhotoIdRepository } from '../photo-ids'
import { CULL_TAG, FavouritePickRepository, MarkRepository, PICK_TAG } from '../server'

/**
 * Builds MarkRepository over the two tags and the favourites.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads, writes
 */
export class MarkRepositoryFactory {
  static build(
    sender: ImmichRequestSender,
    searcher: AssetSearcher,
    favouriteRepository: FavouriteRepository,
    unpickedFavourites: PhotoIdRepository,
  ): MarkRepository {
    return new MarkRepository(
      new TagRepository(sender, searcher, PICK_TAG),
      new TagRepository(sender, searcher, CULL_TAG),
      new FavouritePickRepository(favouriteRepository, unpickedFavourites),
    )
  }
}
