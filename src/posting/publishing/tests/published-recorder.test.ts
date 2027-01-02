// @vitest-environment node
import { mkdtemp, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DeliveryRepository } from '../../deliveries'
import { PhotoRecipe, PreparedPhotoRepository } from '../../photos'
import { RemotePost } from '../../pixelfed/posts/models/remote-post'
import type { SqlDatabase } from '../../store'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { buildGroupStores } from '../../testUtils/group-stores'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { aViewReader } from '../../testUtils/a-view-reader'
import { PublishedRecorder } from '../published-recorder'
import { PublishingLogger } from '../publishing-logger'

const ADA = { server: 'https://pixelfed.example', id: '1', username: 'ada' }
const remotePost = new RemotePost('77', 'https://pixelfed.example/p/ada/77', null, null)
const [a, b, c] = ['a', 'b', 'c'].map((assetId) => aFoundPhoto({ assetId }))
const keyOf = (photo: typeof a) => PhotoRecipe.buildKey(photo, 15_000_000)

/** Post 1, boats, holds b and c. Post 2, trams, holds a and b, and is publishing. */
describe('PublishedRecorder', () => {
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  let database: SqlDatabase
  let deliveries: DeliveryRepository
  let files: PreparedPhotoRepository
  let folder: string
  let recorder: PublishedRecorder

  beforeEach(async () => {
    vi.resetAllMocks()
    database = openTestDatabase()
    buildGroupStores(database).posts.saveFound([
      aFoundGroup({ tagName: 'cullgull/2026-12/boats', photos: [b, c] }),
      aFoundGroup({ tagName: 'cullgull/2026-12/trams', photos: [a, b] }),
    ])
    deliveries = new DeliveryRepository(database, Date.now)
    deliveries.begin(2, ADA, aNewAttempt())
    folder = await mkdtemp(join(tmpdir(), 'cullgull-recorder-'))
    files = new PreparedPhotoRepository(folder)
    await Promise.all([a, b, c].map((photo) => files.save(keyOf(photo), Buffer.from('a picture'))))
    const viewReader = await aViewReader(database)
    recorder = new PublishedRecorder(deliveries, viewReader, files, new PublishingLogger(logger))
  })

  describe('record', () => {
    it('saves the post, and deletes its files but for one that an unpublished group has', async () => {
      await recorder.record(2, 1, remotePost)

      expect(deliveries.findDelivery(2)?.state).toBe('published')
      expect((await readdir(folder)).sort()).toEqual([`${keyOf(b)}.jpg`, `${keyOf(c)}.jpg`].sort())
      expect(logger.info).toHaveBeenCalledWith('Published: post 2, Pixelfed post 77')
    })

    it('keeps the post published, and logs it, when the files cannot be deleted', async () => {
      vi.spyOn(files, 'deleteAllBut').mockRejectedValue(new Error('Folder is read-only'))

      await recorder.record(2, 1, remotePost)

      expect(deliveries.findDelivery(2)?.state).toBe('published')
      expect(logger.warn).toHaveBeenCalledWith('Prepared files not deleted: post 2, Error')
    })

    it('throws, and deletes nothing, when the state cannot be saved', async () => {
      database.exec('PRAGMA query_only = ON')

      await expect(recorder.record(2, 1, remotePost)).rejects.toThrow()

      expect(await readdir(folder)).toHaveLength(3)
    })
  })
})
