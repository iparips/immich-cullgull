import { AlbumReader, AssetSearcher, ImageReader, ImmichRequestSender } from '../../shared/immich'
import { type AccountRepository, LimitsRefresher } from '../accounts'
import {
  AlbumChoiceRepository,
  AlbumImporter,
  AlbumPhotoRepository,
  GroupRefresher,
  type GroupStores,
  LoosePhotoReader,
  PostRepository,
} from '../groups'
import { GroupReader, PostTagReader } from '../immich'
import { PhotoPreparer, PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import type { LimitsReader } from '../pixelfed'
import { PostsViewReader } from '../posts-view'
import { TagPattern } from '../rules'
import type { PostServices } from '../server'
import type { SqlDatabase } from '../store'
import type { PostingParts } from './posting-parts'

export class PostServicesFactory {
  static build(
    parts: PostingParts,
    accounts: AccountRepository,
    limits: LimitsReader,
  ): PostServices {
    const pattern = new TagPattern()
    const immich = PostServicesFactory.buildImmichReaders(parts, pattern)
    const stores = PostServicesFactory.buildStores(parts.database)
    const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos)
    const importer = new AlbumImporter(immich.groups, stores, Date.now)
    const limitsRefresher = new LimitsRefresher(accounts, limits)
    return {
      albumReader: immich.albums,
      viewReader: new PostsViewReader(accounts, stores, pattern, loosePhotos),
      refresher: new GroupRefresher(importer, limitsRefresher),
      posts: stores.posts,
      ...PostServicesFactory.buildPhotoServices(parts.repoRoot, immich.preparer),
      logger: parts.logger,
    }
  }

  private static buildStores(database: SqlDatabase): GroupStores {
    return {
      posts: new PostRepository(database),
      choices: new AlbumChoiceRepository(database),
      albumPhotos: new AlbumPhotoRepository(database),
    }
  }

  private static buildPhotoServices(repoRoot: string, preparer: PhotoPreparer) {
    const preparedRepository = new PreparedPhotoRepository(`${repoRoot}/state/posting/prepared`)
    const preparedReader = new PreparedPhotoReader(preparer, preparedRepository)
    return { preparedReader, preparedRepository }
  }

  private static buildImmichReaders({ config, fetchFn }: PostingParts, pattern: TagPattern) {
    const sender = new ImmichRequestSender(config.immichUrl, config.immichApiKey, fetchFn)
    const searcher = new AssetSearcher(sender)
    const albums = new AlbumReader(sender, searcher)
    return {
      albums,
      groups: new GroupReader(new PostTagReader(sender, pattern), searcher, pattern, albums),
      preparer: new PhotoPreparer(new ImageReader(sender)),
    }
  }
}
