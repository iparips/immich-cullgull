import { vi } from 'vitest'
import type { AlbumReader, ImageReader } from '../../shared/immich'
import type { DeliveryRepository } from '../deliveries'
import type { GroupDrafter } from '../drafting'
import type { AlbumPhotoRepository, GroupChanger, GroupRefresher, PostRepository } from '../groups'
import type { PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import type { PostsViewReader } from '../posts-view'
import type { ConfirmedPostPublisher, UnknownPostChecker } from '../publishing'
import type { QueueRepository, QueueSwitch, QueueViewReader } from '../queue'
import type { QueueApprover } from '../schedule'
import type { PostServices } from '../server'
import type { PostingTimesRepository, SuggestionSettings } from '../settings'
import type { SuggestionRepository, TextRepository } from '../suggestions'

const buildReaders = () => ({
  albumReader: { listAlbums: vi.fn<AlbumReader['listAlbums']>() },
  viewReader: {
    read: vi.fn<PostsViewReader['read']>(),
    findPhoto: vi.fn<PostsViewReader['findPhoto']>(),
    listKeys: vi.fn<PostsViewReader['listKeys']>(),
  },
  preparedReader: { read: vi.fn<PreparedPhotoReader['read']>() },
  albumPhotos: { findPhoto: vi.fn<AlbumPhotoRepository['findPhoto']>() },
  imageReader: { readImage: vi.fn<ImageReader['readImage']>() },
})

const buildGroupChanger = () => ({
  makeGroup: vi.fn<GroupChanger['makeGroup']>(),
  addPhotos: vi.fn<GroupChanger['addPhotos']>(),
  undoGrouping: vi.fn<GroupChanger['undoGrouping']>(),
  takeOut: vi.fn<GroupChanger['takeOut']>(),
})

const buildPublishing = () => ({
  deliveries: {
    isLocked: vi.fn<DeliveryRepository['isLocked']>().mockReturnValue(false),
    findDelivery: vi.fn<DeliveryRepository['findDelivery']>(),
    listDeliveries: vi.fn<DeliveryRepository['listDeliveries']>(),
  },
  publisher: { publish: vi.fn<ConfirmedPostPublisher['publish']>() },
  checker: { check: vi.fn<UnknownPostChecker['check']>() },
})

const buildSuggesting = () => ({
  texts: {
    saveTyped: vi.fn<TextRepository['saveTyped']>(),
    undo: vi.fn<TextRepository['undo']>(),
  },
  suggestions: { listSuggestions: vi.fn<SuggestionRepository['listSuggestions']>() },
  suggestionSettings: { saveIsOn: vi.fn<SuggestionSettings['saveIsOn']>() },
  drafter: {
    draftMade: vi.fn<GroupDrafter['draftMade']>(),
    draftAdded: vi.fn<GroupDrafter['draftAdded']>(),
    draftOpened: vi.fn<GroupDrafter['draftOpened']>(),
    draftAnother: vi.fn<GroupDrafter['draftAnother']>(),
    draftAgain: vi.fn<GroupDrafter['draftAgain']>(),
  },
})

const buildQueue = () => ({
  queue: {
    arrange: vi.fn<QueueRepository['arrange']>(),
    remove: vi.fn<QueueRepository['remove']>(),
    isQueued: vi.fn<QueueRepository['isQueued']>().mockReturnValue(false),
    markEdited: vi.fn<QueueRepository['markEdited']>(),
    dismiss: vi.fn<QueueRepository['dismiss']>(),
  },
  queueSwitch: {
    pause: vi.fn<QueueSwitch['pause']>(),
    resume: vi.fn<QueueSwitch['resume']>(),
    restart: vi.fn<QueueSwitch['restart']>(),
  },
  queueView: { read: vi.fn<QueueViewReader['read']>() },
  approver: { approve: vi.fn<QueueApprover['approve']>() },
  postingTimes: { save: vi.fn<PostingTimesRepository['save']>() },
})

/** Each service the controllers call, as mocks. No post is locked. */
export function aFakePostServices() {
  const mocks = {
    ...buildReaders(),
    ...buildPublishing(),
    ...buildQueue(),
    groupChanger: buildGroupChanger(),
    refresher: {
      choose: vi.fn<GroupRefresher['choose']>(),
      refresh: vi.fn<GroupRefresher['refresh']>(),
    },
    posts: { saveOrder: vi.fn<PostRepository['saveOrder']>() },
    ...buildSuggesting(),
    preparedRepository: { deleteAllBut: vi.fn<PreparedPhotoRepository['deleteAllBut']>() },
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
  }
  return { ...mocks, services: mocks as unknown as PostServices }
}
