import { vi } from 'vitest'
import type { FetchFn } from '../../shared/wire/models/fetch-fn'
import { AlbumImporter } from '../groups'
import { AlbumChoice } from '../groups/models/album-choice'
import type { GroupReader } from '../immich'
import { AlbumGroups } from '../immich/models/album-groups'
import type { FoundGroup } from '../immich/models/found-group'
import { ApprovedPhotos } from '../queue'
import { QueueState } from '../queue/models/queue-state'
import {
  QueueApprover,
  ScheduleLogger,
  ScheduleRunner,
  TurnRecorder,
  TurnRunner,
  TurnTrier,
} from '../schedule'
import { PostingTimes } from '../settings/models/posting-times'
import type { SqlDatabase } from '../store'
import { aFoundGroup, aFoundPhoto } from './a-found-photo'
import { aPublishingSide, type PublishingSide } from './a-publishing-side'
import { buildGroupStores } from './group-stores'
import { openTestDatabase } from './open-test-database'
import { buildQueueParts } from './queue-parts'

const COUNTED_FROM = '2027-01-02T10:00:00.000Z'

/** A group for each name, with one photo that is named as the group is. */
export function anAlbum(...names: readonly string[]): FoundGroup[] {
  return names.map((name) =>
    aFoundGroup({
      tagName: `cullgull/2026-12/${name}`,
      photos: [aFoundPhoto({ assetId: name, fileName: `${name}.jpg` })],
    }),
  )
}

/**
 * Holds every group of the album, captioned and queued in that order, for 18:00 in Paris each day.
 * They were approved on 2 January 2027 at 10:00 UTC.
 */
export async function aQueuedDatabase(album: readonly FoundGroup[]): Promise<SqlDatabase> {
  const database = openTestDatabase()
  const { posts, choices } = buildGroupStores(database)
  const { accounts, deliveries } = await aPublishingSide(database, vi.fn())
  const queueParts = buildQueueParts({ database, accounts, posts, deliveries }, Date.now)
  posts.saveFound(album)
  choices.save(new AlbumChoice({ id: 'album-1', name: 'Lisbon' }, COUNTED_FROM, []))
  album.forEach((_, index) => {
    posts.saveCaption(index + 1, 'A secret caption')
    const post = posts.findPost(index + 1)
    if (post) queueParts.queue.add(post.id, ApprovedPhotos.buildFrom(post), null)
  })
  queueParts.postingTimes.save(new PostingTimes([0, 1, 2, 3, 4, 5, 6], '18:00', 'Europe/Paris'))
  const account = { server: 'https://pixelfed.example', id: '1' }
  queueParts.states.save(new QueueState(null, COUNTED_FROM, account))
  return database
}

function buildRunner(side: PublishingSide, importer: AlbumImporter) {
  const { accounts, publisher, checker, deliveries, queueParts, nowFn } = side
  const parts = { ...queueParts, deliveries }
  const logger = new ScheduleLogger(side.logger)
  const recorder = new TurnRecorder(parts, logger, nowFn)
  const trier = new TurnTrier(parts, { importer, accounts, publisher, recorder }, logger, nowFn)
  const turnRunner = new TurnRunner(parts, { trier, checker, recorder }, nowFn)
  const steps = { reconciler: queueParts.reconciler, turnRunner }
  const runner = new ScheduleRunner(queueParts, queueParts.postingTimes, steps, { logger, nowFn })
  return { trier, runner }
}

/**
 * The real schedule over that database, on the test's clock. readGroupsFn gives the album as it is
 * then. Making a second one over the same database is a restart.
 */
export async function aSchedule(
  database: SqlDatabase,
  fetchFn: FetchFn,
  nowFn: () => number,
  album: readonly FoundGroup[],
) {
  const side = await aPublishingSide(database, fetchFn, nowFn)
  const { stores, queueParts, saver, guard, posts, deliveries, texts } = side
  const readGroupsFn = vi.fn<GroupReader['readGroups']>()
  readGroupsFn.mockImplementation(() => Promise.resolve(new AlbumGroups(album, [], [])))
  const reader = { readGroups: readGroupsFn } as unknown as GroupReader
  const importer = new AlbumImporter(reader, stores, nowFn, queueParts.reconciler)
  const approver = new QueueApprover(saver, guard, posts, { ...queueParts, deliveries, texts })
  return { ...side, ...queueParts, ...buildRunner(side, importer), readGroupsFn, approver }
}

export type Schedule = Awaited<ReturnType<typeof aSchedule>>
