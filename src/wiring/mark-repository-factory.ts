import {
  type AssetSearcher,
  type FavouriteRepository,
  type ImmichRequestSender,
  TagRepository,
} from '../immich'
import type { PhotoIdRepository } from '../photo-ids'
import { CULL_TAG, FavouritePickRepository, MarkRepository, PICK_TAG } from '../server'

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
