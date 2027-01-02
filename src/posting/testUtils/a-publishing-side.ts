import { vi } from 'vitest'
import type { FetchFn } from '../../shared/wire/models/fetch-fn'
import { type PreparedPhotoReader, PreparedPhotoRepository } from '../photos'
import {
  AccountReader,
  MediaUploader,
  PixelfedRequestSender,
  PostCreator,
  RecentPostReader,
  UploadChecker,
} from '../pixelfed'
import {
  AttemptRunner,
  ConfirmedPostPublisher,
  ConfirmedTextSaver,
  LostPostFinder,
  PhotoSender,
  PostPublisher,
  PreparedFileReader,
  PublishedRecorder,
  PublishGuard,
  PublishingLogger,
  UnknownPostChecker,
} from '../publishing'
import type { SqlDatabase } from '../store'
import { TextRepository } from '../suggestions'
import { aFoundGroup, aFoundPhoto } from './a-found-photo'
import { aConnectedReader } from './a-view-reader'
import { buildGroupStores } from './group-stores'
import { openTestDatabase } from './open-test-database'
import { buildQueueParts } from './queue-parts'
import { buildViewStores } from './view-stores'

/** Holds post 1, trams, with photos a and b and a caption. */
export function aDatabaseWithTrams(): SqlDatabase {
  const database = openTestDatabase()
  const { posts } = buildGroupStores(database)
  const photos = ['a', 'b'].map((assetId) =>
    aFoundPhoto({ assetId, fileName: `${assetId}.jpg`, isEdited: assetId === 'b' }),
  )
  posts.saveFound([aFoundGroup({ photos })])
  posts.saveCaption(1, 'Trams at night')
  posts.saveAltText(1, 'b', 'A yellow tram')
  return database
}

/** What keeps and reads the posts, with the account of aPixelfedAccount connected. */
async function buildReaders(database: SqlDatabase, nowFn: () => number) {
  const stores = buildViewStores(database, false, nowFn)
  const { accounts, viewReader } = await aConnectedReader(database, stores)
  const { posts, deliveries, suggestions } = stores
  const texts = new TextRepository(database, posts)
  const queueParts = buildQueueParts({ database, accounts, posts, deliveries }, nowFn)
  const kept = { posts, texts, suggestions, deliveries }
  return { accounts, viewReader, ...kept, stores, queueParts, nowFn }
}

type Readers = Awaited<ReturnType<typeof buildReaders>>

function buildChecker(readers: Readers, sender: PixelfedRequestSender, logger: PublishingLogger) {
  const { accounts, viewReader, deliveries, nowFn } = readers
  const files = new PreparedPhotoRepository('/nowhere')
  const recorder = new PublishedRecorder(deliveries, viewReader, files, logger)
  const finder = new LostPostFinder(new RecentPostReader(sender), new UploadChecker(sender), nowFn)
  const checker = new UnknownPostChecker({ accounts, finder, recorder }, deliveries, logger)
  return { recorder, checker }
}

/** prepareFn gives the bytes of a picture, which are the same for each until a test says otherwise. */
function buildPhotoSender({ deliveries }: Readers, sender: PixelfedRequestSender) {
  const prepareFn = vi.fn<PreparedPhotoReader['read']>().mockResolvedValue(Buffer.from('a picture'))
  const steps = {
    files: new PreparedFileReader({ read: prepareFn } as unknown as PreparedPhotoReader),
    accounts: new AccountReader(sender),
    uploader: new MediaUploader(sender),
  }
  return { prepareFn, photoSender: new PhotoSender(steps, deliveries) }
}

/** The real publisher and checker over that database. Making a second one over it is a restart. */
export async function aPublishingSide(
  database: SqlDatabase,
  fetchFn: FetchFn,
  nowFn: () => number = Date.now,
) {
  const readers = await buildReaders(database, nowFn)
  const { accounts, viewReader, texts, deliveries } = readers
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  const publishingLogger = new PublishingLogger(logger)
  const sender = new PixelfedRequestSender(fetchFn)
  const { recorder, checker } = buildChecker(readers, sender, publishingLogger)
  const { prepareFn, photoSender } = buildPhotoSender(readers, sender)
  const steps = { photoSender, creator: new PostCreator(sender), recorder }
  const runner = new AttemptRunner(steps, deliveries, publishingLogger)
  const guard = new PublishGuard(viewReader, accounts, nowFn)
  const publisher = new PostPublisher({ guard, runner, checker }, accounts, deliveries)
  const saver = new ConfirmedTextSaver(guard, texts)
  const confirmedPublisher = new ConfirmedPostPublisher(saver, publisher, texts)
  return { ...readers, prepareFn, logger, checker, guard, publisher, saver, confirmedPublisher }
}

export type PublishingSide = Awaited<ReturnType<typeof aPublishingSide>>
