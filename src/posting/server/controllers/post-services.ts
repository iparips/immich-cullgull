import type { AlbumReader, ImageReader } from '../../../shared/immich'
import type { Logger } from '../../../shared/server'
import type { DeliveryRepository } from '../../deliveries'
import type { GroupDrafter } from '../../drafting'
import type {
  AlbumPhotoRepository,
  GroupChanger,
  GroupRefresher,
  PostRepository,
} from '../../groups'
import type { PreparedPhotoReader, PreparedPhotoRepository } from '../../photos'
import type { PostsViewReader } from '../../posts-view'
import type { ConfirmedPostPublisher, UnknownPostChecker } from '../../publishing'
import type { QueueRepository, QueueSwitch, QueueViewReader } from '../../queue'
import type { QueueApprover } from '../../schedule'
import type { PostingTimesRepository, SuggestionSettings } from '../../settings'
import type { SuggestionRepository, TextRepository } from '../../suggestions'

/** What answering about the groups needs. */
export interface PostServices {
  albumReader: AlbumReader
  viewReader: PostsViewReader
  refresher: GroupRefresher
  posts: PostRepository
  preparedReader: PreparedPhotoReader
  preparedRepository: PreparedPhotoRepository
  logger: Logger
  groupChanger: GroupChanger
  albumPhotos: AlbumPhotoRepository
  imageReader: ImageReader
  deliveries: DeliveryRepository
  publisher: ConfirmedPostPublisher
  checker: UnknownPostChecker
  texts: TextRepository
  suggestions: SuggestionRepository
  suggestionSettings: SuggestionSettings
  drafter: GroupDrafter
  queue: QueueRepository
  queueSwitch: QueueSwitch
  queueView: QueueViewReader
  approver: QueueApprover
  postingTimes: PostingTimesRepository
}
