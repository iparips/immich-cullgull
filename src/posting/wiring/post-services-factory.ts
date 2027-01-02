import {
  AlbumReader,
  AssetSearcher,
  ImageReader,
  ImmichRequestSender,
  PhotoTagger,
} from '../../shared/immich'
import { type AccountRepository, LimitsRefresher } from '../accounts'
import {
  AlbumImporter,
  GroupChanger,
  GroupingChecker,
  GroupRefresher,
  GroupRegrouper,
  LoosePhotoReader,
} from '../groups'
import type { ImportListener } from '../groups/models/import-listener'
import { GroupReader, GroupTagger, PostTagReader } from '../immich'
import { PhotoPreparer, PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import { LimitsReader, type PixelfedRequestSender } from '../pixelfed'
import { PostsViewReader, type ViewStores } from '../posts-view'
import { TagPattern } from '../rules'
import type { PostServices } from '../server'
import { DraftingFactory } from './drafting-factory'
import type { PostingParts } from './posting-parts'
import { PublishingFactory } from './publishing-factory'
import { StoresFactory } from './stores-factory'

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
  listener: ImportListener
  loosePhotos: LoosePhotoReader
  pattern: TagPattern
}

/**
 * Builds the services that the controllers for groups and photos call.
 *
 * Externals:
 * - Immich API: reads, writes
 * - Mistral API: reads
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
    const groupParts = PostServicesFactory.buildGroupParts(parts, accounts)
    const { immich, stores, loosePhotos, pattern } = groupParts
    const limits = new LimitsRefresher(accounts, new LimitsReader(sender))
    const services = {
      ...PostServicesFactory.buildGroupServices(groupParts, limits),
      viewReader: new PostsViewReader(accounts, stores, pattern, loosePhotos),
      ...PostServicesFactory.buildPhotoServices(parts.repoRoot, immich),
      logger: parts.logger,
      ...StoresFactory.buildKeepers(parts.database, stores),
    }
    const drafter = DraftingFactory.build({ ...parts, ...services, stores, accounts, sender })
    return { ...services, drafter, ...PublishingFactory.build({ ...services, accounts, sender }) }
  }

  private static buildGroupParts(parts: PostingParts, accounts: AccountRepository): GroupParts {
    const pattern = new TagPattern()
    const { stores, queueParts } = StoresFactory.buildStores(parts, accounts)
    return {
      immich: PostServicesFactory.buildImmichReaders(parts, pattern),
      stores,
      listener: queueParts.reconciler,
      loosePhotos: new LoosePhotoReader(stores.posts, stores.albumPhotos, stores.deliveries),
      pattern,
    }
  }

  /** One importer for both, or their imports could overlap. */
  private static buildGroupServices(
    { immich, stores, listener, loosePhotos, pattern }: GroupParts,
    limitsRefresher: LimitsRefresher,
  ) {
    const { posts, albumPhotos, deliveries } = stores
    const { tagger } = immich
    const regrouper = new GroupRegrouper(tagger, posts, deliveries)
    const importer = new AlbumImporter(immich.groups, stores, Date.now, listener)
    const checker = new GroupingChecker(posts, loosePhotos, pattern, deliveries)
    return {
      refresher: new GroupRefresher(importer, limitsRefresher),
      groupChanger: new GroupChanger(checker, posts, { tagger, regrouper }, importer),
      posts,
      albumPhotos,
    }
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
