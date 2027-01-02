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
import { PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import { LimitsReader, type PixelfedRequestSender } from '../pixelfed'
import { PostsViewReader, type ViewStores } from '../posts-view'
import { TagPattern } from '../rules'
import type { SchedulePulse } from '../schedule'
import type { PostServices } from '../server'
import { DraftingFactory } from './drafting-factory'
import { type ImmichReaders, ImmichReadersFactory } from './immich-readers-factory'
import type { PostingParts } from './posting-parts'
import { PublishingFactory } from './publishing-factory'
import { ScheduleFactory } from './schedule-factory'
import { StoresFactory } from './stores-factory'

interface GroupParts {
  immich: ImmichReaders
  stores: ViewStores
  listener: ImportListener
  loosePhotos: LoosePhotoReader
  pattern: TagPattern
}

interface SavedParts {
  accounts: AccountRepository
  stores: ViewStores
  reconciler: ImportListener
  limits: LimitsRefresher
}

export interface PostSideParts {
  services: PostServices
  pulse: SchedulePulse
}

/**
 * Builds the services that the controllers for groups and photos call, and the schedule.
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
  ): PostSideParts {
    const { stores, queueParts } = StoresFactory.buildStores(parts, accounts)
    const limits = new LimitsRefresher(accounts, new LimitsReader(sender))
    const { reconciler } = queueParts
    const built = PostServicesFactory.buildServices(parts, { accounts, stores, reconciler, limits })
    const { importer, ...services } = built
    const drafter = DraftingFactory.build({ ...parts, ...services, stores, accounts, sender })
    const publishing = PublishingFactory.build({ ...services, accounts, sender })
    const scheduleParts = { ...services, queueParts, publishing, importer, accounts }
    const { approver, pulse } = ScheduleFactory.build(scheduleParts)
    return { services: { ...services, ...publishing, ...queueParts, drafter, approver }, pulse }
  }

  private static buildServices(
    parts: PostingParts,
    { accounts, stores, reconciler, limits }: SavedParts,
  ) {
    const pattern = new TagPattern()
    const immich = ImmichReadersFactory.build(parts, pattern)
    const loosePhotos = new LoosePhotoReader(stores.posts, stores.albumPhotos, stores.deliveries)
    const groupParts = { immich, stores, listener: reconciler, loosePhotos, pattern }
    return {
      ...PostServicesFactory.buildGroupServices(groupParts, limits),
      viewReader: new PostsViewReader(accounts, stores, pattern, loosePhotos),
      ...PostServicesFactory.buildPhotoServices(parts.repoRoot, immich),
      logger: parts.logger,
      ...StoresFactory.buildKeepers(parts.database, stores),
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
      importer,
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
}
