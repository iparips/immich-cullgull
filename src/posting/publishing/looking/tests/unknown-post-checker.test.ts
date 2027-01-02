// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AccountRepository } from '../../../accounts'
import { DeliveryRepository } from '../../../deliveries'
import { PixelfedSession } from '../../../pixelfed/models/pixelfed-session'
import { RemotePost } from '../../../pixelfed/posts/models/remote-post'
import type { SqlDatabase } from '../../../store'
import { aNewAttempt } from '../../../testUtils/a-delivery'
import { aPixelfedAccount } from '../../../testUtils/a-pixelfed-account'
import { openTestDatabase } from '../../../testUtils/open-test-database'
import type { PublishedRecorder } from '../../published-recorder'
import { PublishingLogger } from '../../publishing-logger'
import type { LostPostFinder } from '../lost-post-finder'
import { LookUnsure } from '../models/look-unsure'
import { PostAbsent } from '../models/post-absent'
import { PostFound } from '../models/post-found'
import { UnknownPostChecker } from '../unknown-post-checker'

const ADA = { server: 'https://pixelfed.example', id: '1', username: 'ada' }
const doubt = { reason: 'Could not check.', checkAfter: null }
const remotePost = new RemotePost('77', 'https://pixelfed.example/p/ada/77', null, null)
const WENT_TO_ADA = 'This went to @ada on pixelfed.example. Connect that account, then check again.'

describe('UnknownPostChecker', () => {
  const accounts = {
    find: vi.fn<AccountRepository['find']>(),
    openSession: vi.fn<AccountRepository['openSession']>(),
  }
  const finder = { find: vi.fn<LostPostFinder['find']>() }
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  let database: SqlDatabase
  let deliveries: DeliveryRepository
  let checker: UnknownPostChecker

  const buildChecker = () => {
    const recorder: Pick<PublishedRecorder, 'record'> = {
      record: (...sent) => Promise.resolve(deliveries.markPublished(...sent)),
    }
    const steps = { accounts, finder, recorder } as unknown as ConstructorParameters<
      typeof UnknownPostChecker
    >[0]
    return new UnknownPostChecker(steps, deliveries, new PublishingLogger(logger))
  }
  const begin = (postId: number) => deliveries.begin(postId, ADA, aNewAttempt()).attempts.at(-1)!.id

  /** Post 1 is unknown, and its account is connected. */
  beforeEach(() => {
    vi.resetAllMocks()
    database = openTestDatabase()
    database.exec("INSERT INTO post (tag_name) VALUES ('a'), ('b')")
    deliveries = new DeliveryRepository(database, Date.now)
    deliveries.markUnknown(1, begin(1), { reason: 'No answer.', checkAfter: null })
    accounts.find.mockReturnValue(aPixelfedAccount())
    accounts.openSession.mockResolvedValue(new PixelfedSession(ADA.server, 'a-token'))
    checker = buildChecker()
  })

  describe('check', () => {
    it('saves a post that was found as published', async () => {
      finder.find.mockResolvedValue(new PostFound(remotePost))

      await checker.check(1)

      expect(deliveries.findDelivery(1)).toMatchObject({
        state: 'published',
        published: { link: 'https://pixelfed.example/p/ada/77' },
      })
      expect(logger.warn).toHaveBeenCalledWith('Looked for post 1: found')
    })

    it('saves an absent post as failed, to be published again', async () => {
      finder.find.mockResolvedValue(new PostAbsent())

      await checker.check(1)

      expect(deliveries.findDelivery(1)).toMatchObject({
        state: 'failed',
        failure: 'Pixelfed does not have this post. You can publish it again.',
        fault: 'absent',
      })
    })

    it('keeps the post unknown, with the reason, when the look is unsure', async () => {
      finder.find.mockResolvedValue(new LookUnsure(doubt))

      await checker.check(1)

      expect(deliveries.findDelivery(1)).toMatchObject({ state: 'unknown', doubt })
    })

    it.each([
      ['has another ID', aPixelfedAccount({ id: '2' })],
      ['is on another server', aPixelfedAccount({ server: 'https://other.example' })],
      ['is gone', null],
    ])('looks for nothing when the account connected %s', async (_, account) => {
      accounts.find.mockReturnValue(account)

      await checker.check(1)

      expect(finder.find).not.toHaveBeenCalled()
      expect(deliveries.findDelivery(1)?.doubt?.reason).toBe(WENT_TO_ADA)
    })

    it('looks for nothing when the access cannot be read', async () => {
      accounts.openSession.mockResolvedValue(null)

      await checker.check(1)

      expect(finder.find).not.toHaveBeenCalled()
      expect(deliveries.findDelivery(1)?.doubt?.reason).toBe(
        'Connect @ada on pixelfed.example again, then check again.',
      )
    })

    it('looks for nothing when the session opened is for another server', async () => {
      accounts.openSession.mockResolvedValue(new PixelfedSession('https://other.example', 'b'))

      await checker.check(1)

      expect(finder.find).not.toHaveBeenCalled()
      expect(deliveries.findDelivery(1)?.doubt?.reason).toBe(WENT_TO_ADA)
    })

    it('looks for nothing when the account was replaced while its token was opened', async () => {
      accounts.openSession.mockImplementation(() => {
        accounts.find.mockReturnValue(aPixelfedAccount({ id: '2' }))
        return Promise.resolve(new PixelfedSession(ADA.server, 'a-token'))
      })

      await checker.check(1)

      expect(finder.find).not.toHaveBeenCalled()
    })

    it.each([2, 7])('throws when the post is not unknown: %i', async (postId) => {
      await expect(checker.check(postId)).rejects.toThrow(
        'This post is settled already. Reload the page.',
      )
    })

    it('changes nothing when the post was published again while the look ran', async () => {
      finder.find.mockImplementation(() => {
        deliveries.markFailed(1, 1, 'No')
        begin(1)
        return Promise.resolve(new PostAbsent())
      })

      await checker.check(1)

      expect(deliveries.findDelivery(1)?.state).toBe('publishing')
    })
  })

  describe('checkIfUnknown', () => {
    it('looks for nothing when the post is settled', async () => {
      deliveries.markFailed(1, 1, 'No')

      await checker.checkIfUnknown(1)

      expect(finder.find).not.toHaveBeenCalled()
      expect(logger.error).not.toHaveBeenCalled()
    })
  })

  describe('recover', () => {
    it('makes a publishing post unknown, and looks for each even when one look fails', async () => {
      begin(2)
      finder.find.mockRejectedValueOnce(new RangeError('A bug'))
      finder.find.mockResolvedValueOnce(new PostAbsent())

      await checker.recover()

      expect(finder.find.mock.calls.map(([{ postId, state }]) => [postId, state])).toEqual([
        [1, 'unknown'],
        [2, 'unknown'],
      ])
      expect(deliveries.listDeliveries().map(({ state }) => state)).toEqual(['unknown', 'failed'])
      expect(logger.error).toHaveBeenCalledWith('Could not look for post 1: RangeError')
    })

    it("logs the error's name, and does not throw, when the posts cannot be read", async () => {
      database.exec('PRAGMA query_only = ON')

      await checker.recover()

      expect(logger.error).toHaveBeenCalledExactlyOnceWith('Could not look for posts: Error')
    })
  })
})
