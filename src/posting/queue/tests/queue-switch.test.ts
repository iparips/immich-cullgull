// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AccountRepository } from '../../accounts'
import { PostingRefusal } from '../../models/posting-refusal'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { ApprovedPhotos } from '../approved-photos'
import { type PausedBy, QueueState } from '../models/queue-state'
import { QueueRepository } from '../queue-repository'
import { QueueStateRepository } from '../queue-state-repository'
import { QueueSwitch } from '../queue-switch'
import { TurnRepository } from '../turn-repository'

const NOW = '2027-01-04T17:00:10.000Z'
const EARLIER = '2027-01-02T10:00:00.000Z'
const MONDAY = '2027-01-04T17:00:00.000Z'
const ADA = { server: 'https://pixelfed.example', id: '1' }
const EVE = { server: 'https://pixelfed.example', id: '2' }

/** The Queue holds a group approved for ada, who is connected. */
describe('QueueSwitch', () => {
  const findAccountFn = vi.fn<AccountRepository['find']>()
  let queue: QueueRepository
  let turns: TurnRepository
  let states: QueueStateRepository
  let queueSwitch: QueueSwitch
  const nowFn = () => Date.parse(NOW)
  const startAs = (pausedBy: PausedBy | null) => states.save(new QueueState(pausedBy, EARLIER, ADA))
  const connectEve = () => findAccountFn.mockReturnValue(aPixelfedAccount(EVE))

  beforeEach(() => {
    const database = openTestDatabase()
    database.exec("INSERT INTO post (tag_name) VALUES ('a')")
    queue = new QueueRepository(database, nowFn)
    turns = new TurnRepository(database, nowFn)
    states = new QueueStateRepository(database)
    const accounts = { find: findAccountFn } as unknown as AccountRepository
    queueSwitch = new QueueSwitch({ queue, turns, states }, accounts, nowFn)
    findAccountFn.mockReturnValue(aPixelfedAccount(ADA))
    queue.add(1, new ApprovedPhotos({ a: 'AAAA' }), null)
    turns.open(MONDAY)
    startAs(null)
  })

  describe('pause', () => {
    it.each(['user', 'access'] as const)('pauses a Queue that runs by the %s', (by) => {
      queueSwitch.pause(by)

      expect(states.find()).toEqual({ pausedBy: by, countFrom: EARLIER, account: ADA })
      expect(turns.find()?.outcome).toBe('closed')
    })

    it('leaves who paused it before', () => {
      startAs('user')

      queueSwitch.pause('access')

      expect(states.find().pausedBy).toBe('user')
    })
  })

  describe('resume', () => {
    it('runs for the account connected now, counts from now, and closes the open turn', () => {
      startAs('account')
      connectEve()

      queueSwitch.resume()

      expect(states.find()).toEqual({ pausedBy: null, countFrom: NOW, account: EVE })
      expect(turns.find()?.outcome).toBe('closed')
    })

    it('throws PostingRefusal when no account is connected', () => {
      startAs('user')
      findAccountFn.mockReturnValue(null)

      expect(() => queueSwitch.resume()).toThrow(PostingRefusal)

      expect(states.find().pausedBy).toBe('user')
    })
  })

  describe('restart', () => {
    it('counts from now and closes the open turn, paused or not as before', () => {
      startAs('user')

      queueSwitch.restart()

      expect(states.find()).toEqual({ pausedBy: 'user', countFrom: NOW, account: ADA })
      expect(turns.find()?.outcome).toBe('closed')
    })
  })

  describe('handleSignIn', () => {
    it.each([null, 'user', 'account'] as const)(
      'changes nothing for the same account when paused by: %s',
      (pausedBy) => {
        startAs(pausedBy)

        queueSwitch.handleSignIn()

        expect(states.find()).toEqual({ pausedBy, countFrom: EARLIER, account: ADA })
        expect(turns.find()?.outcome).toBeNull()
      },
    )

    it('runs again from now for the same account when access was lost', () => {
      startAs('access')

      queueSwitch.handleSignIn()

      expect(states.find()).toEqual({ pausedBy: null, countFrom: NOW, account: ADA })
      expect(turns.find()?.outcome).toBe('closed')
    })

    it.each([null, 'user', 'access'] as const)(
      'pauses for another account while a group is queued, paused before by: %s',
      (pausedBy) => {
        startAs(pausedBy)
        connectEve()

        queueSwitch.handleSignIn()

        expect(states.find()).toEqual({ pausedBy: 'account', countFrom: EARLIER, account: ADA })
        expect(turns.find()?.outcome).toBe('closed')
      },
    )

    it.each([
      [null, null, EARLIER],
      ['user', 'user', EARLIER],
      ['access', null, NOW],
    ] as const)(
      'takes another account for an empty Queue, paused before by %s and then by %s',
      (before, after, countFrom) => {
        queue.remove(1)
        startAs(before)
        connectEve()

        queueSwitch.handleSignIn()

        expect(states.find()).toEqual({ pausedBy: after, countFrom, account: EVE })
      },
    )
  })

  describe('pauseForOtherAccount', () => {
    it('gives false and changes nothing when the same account is connected', () => {
      expect(queueSwitch.pauseForOtherAccount()).toBe(false)

      expect(states.find().pausedBy).toBeNull()
    })

    it.each([
      ['with another ID', EVE],
      ['with the same ID on another server', { ...ADA, server: 'https://other.example' }],
    ])('gives true and pauses when one %s is connected', (_, account) => {
      findAccountFn.mockReturnValue(aPixelfedAccount(account))

      expect(queueSwitch.pauseForOtherAccount()).toBe(true)

      expect(states.find().pausedBy).toBe('account')
    })
  })

  describe('prepareForGroup', () => {
    it('takes the account connected now, and counts from now, when the Queue is empty', () => {
      queue.remove(1)
      connectEve()

      queueSwitch.prepareForGroup()

      expect(states.find()).toEqual({ pausedBy: null, countFrom: NOW, account: EVE })
    })

    it('changes neither when a group is queued', () => {
      connectEve()

      queueSwitch.prepareForGroup()

      expect(states.find()).toEqual({ pausedBy: null, countFrom: EARLIER, account: ADA })
    })
  })
})
