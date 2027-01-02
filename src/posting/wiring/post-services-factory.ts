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
  GroupRegrouper,
  LoosePhotoReader,
  PostRepository,
} from '../groups'
import { GroupReader, GroupTagger, PostTagReader } from '../immich'
import { PhotoPreparer, PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import { LimitsReader, type PixelfedRequestSender } from '../pixelfed'
import { PostsViewReader, type ViewStores } from '../posts-view'
import { TagPattern } from '../rules'
import type { PostServices } from '../server'
import { SettingRepository, SuggestionSettings } from '../settings'
import type { SqlDatabase } from '../store'
import { SuggestionRepository, TextRepository } from '../suggestions'
import type { PostingParts } from './posting-parts'
import { PublishingFactory } from './publishing-factory'

interface ImmichReaders {
  albums: AlbumReader
  groups: GroupReader
  tagger: GroupTagger
  images: ImageReader
  preparer: PhotoPreparer
}

interface GroupParts {
  immich: ImmichReaders
  stores: ViewStores
  loosePhotos: LoosePhotoReader
  pattern: TagPattern
}

/**
 * Builds the services that the controllers for groups and photos call.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class PostServicesFactory {
  static build(
    parts: PostingParts,
    accounts: AccountRepository,
    sender: PixelfedRequestSender,
  ): PostServices {
    const pattern = new TagPattern()
    const immich = PostServicesFactory.buildImmichReaders(parts, pattern)
    const stores = PostServicesFactory.buildStores(parts)
    const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos, stores.deliveries)
    const groupParts = { immich, stores, loosePhotos, pattern }
    const limits = new LimitsRefresher(accounts, new LimitsReader(sender))
    const services = {
      ...PostServicesFactory.buildGroupServices(groupParts, limits),
      viewReader: new PostsViewReader(accounts, stores, pattern, loosePhotos),
      ...PostServicesFactory.buildPhotoServices(parts.repoRoot, immich),
      logger: parts.logger,
      ...PostServicesFactory.buildKeepers(parts.database, stores),
    }
    return { ...services, ...PublishingFactory.build({ ...services, accounts, sender }) }
  }

  /** One importer for both, or their imports could overlap. */
  private static buildGroupServices(
    { immich, stores, loosePhotos, pattern }: GroupParts,
    limitsRefresher: LimitsRefresher,
  ) {
    const { posts, albumPhotos, deliveries } = stores
    const { tagger } = immich
    const regrouper = new GroupRegrouper(tagger, posts, deliveries)
    const importer = new AlbumImporter(immich.groups, stores, Date.now)
    const checker = new GroupingChecker(posts, loosePhotos, pattern, deliveries)
    return {
      refresher: new GroupRefresher(importer, limitsRefresher),
      groupChanger: new GroupChanger(checker, posts, { tagger, regrouper }, importer),
      posts,
      albumPhotos,
    }
  }

  private static buildStores({ config, database }: PostingParts): ViewStores {
    const settings = new SettingRepository(database)
    return {
      posts: new PostRepository(database),
      choices: new AlbumChoiceRepository(database),
      albumPhotos: new AlbumPhotoRepository(database),
      deliveries: new DeliveryRepository(database, Date.now),
      suggestions: new SuggestionRepository(database),
      suggestionSettings: new SuggestionSettings(settings, config.mistral !== null),
    }
  }

  private static buildKeepers(database: SqlDatabase, { posts, deliveries }: ViewStores) {
    return { deliveries, texts: new TextRepository(database, posts) }
  }

  private static buildPhotoServices(repoRoot: string, { albums, images, preparer }: ImmichReaders) {
    const preparedRepository = new PreparedPhotoRepository(`${repoRoot}/state/posting/prepared`)
    const preparedReader = new PreparedPhotoReader(preparer, preparedRepository)
    return { albumReader: albums, imageReader: images, preparedReader, preparedRepository }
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
