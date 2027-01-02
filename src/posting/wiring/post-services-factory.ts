import {
  AlbumReader,
  AssetSearcher,
  ImageReader,
  ImmichRequestSender,
  PhotoTagger,
} from '../../shared/immich'
import { type AccountRepository, LimitsRefresher } from '../accounts'
import { DeliveryRepository } from '../deliveries'
import {
  AlbumChoiceRepository,
  AlbumImporter,
  AlbumPhotoRepository,
  GroupChanger,
  GroupingChecker,
  GroupRefresher,
  type GroupStores,
  LoosePhotoReader,
  PostRepository,
} from '../groups'
import { GroupReader, GroupTagger, PostTagReader } from '../immich'
import { PhotoPreparer, PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import type { LimitsReader } from '../pixelfed'
import { PostsViewReader } from '../posts-view'
import { TagPattern } from '../rules'
import type { PostServices } from '../server'
import type { SqlDatabase } from '../store'
import type { PostingParts } from './posting-parts'

interface ImmichReaders {
  albums: AlbumReader
  groups: GroupReader
  tagger: GroupTagger
  images: ImageReader
  preparer: PhotoPreparer
}

interface GroupParts {
  immich: ImmichReaders
  stores: GroupStores
  loosePhotos: LoosePhotoReader
  pattern: TagPattern
}

/**
 * Builds the services that the routes for groups and photos call.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Pixelfed API: reads
 * - Posting database: reads, writes
 * - Prepared pictures folder: reads, writes
 */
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
    const viewStores = { ...stores, deliveries: new DeliveryRepository(parts.database, Date.now) }
    const groupParts = { immich, stores, loosePhotos, pattern }
    return {
      ...PostServicesFactory.buildGroupServices(groupParts, new LimitsRefresher(accounts, limits)),
      albumReader: immich.albums,
      imageReader: immich.images,
      viewReader: new PostsViewReader(accounts, viewStores, pattern, loosePhotos),
      ...PostServicesFactory.buildPhotoServices(parts.repoRoot, immich.preparer),
      logger: parts.logger,
    }
  }

  /** One importer for both, or their imports could overlap. */
  private static buildGroupServices(
    { immich, stores, loosePhotos, pattern }: GroupParts,
    limitsRefresher: LimitsRefresher,
  ) {
    const { posts, albumPhotos } = stores
    const importer = new AlbumImporter(immich.groups, stores, Date.now)
    const checker = new GroupingChecker(posts, loosePhotos, pattern)
    return {
      refresher: new GroupRefresher(importer, limitsRefresher),
      groupChanger: new GroupChanger(checker, posts, immich.tagger, importer),
      posts,
      albumPhotos,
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

  private static buildImmichReaders(
    { config, fetchFn }: PostingParts,
    pattern: TagPattern,
  ): ImmichReaders {
    const sender = new ImmichRequestSender(config.immichUrl, config.immichApiKey, fetchFn)
    const searcher = new AssetSearcher(sender)
    const albums = new AlbumReader(sender, searcher)
    const tagReader = new PostTagReader(sender, pattern)
    const images = new ImageReader(sender)
    return {
      albums,
      groups: new GroupReader(tagReader, searcher, pattern, albums),
      tagger: new GroupTagger(tagReader, new PhotoTagger(sender)),
      images,
      preparer: new PhotoPreparer(images),
    }
  }
}
