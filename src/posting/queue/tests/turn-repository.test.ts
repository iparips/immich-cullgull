// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { SqlDatabase } from '../../store'
import { openTestDatabase } from '../../testUtils/open-test-database'
import type { TurnOutcome } from '../models/turn'
import { QueueStateRepository } from '../queue-state-repository'
import { TurnRepository } from '../turn-repository'

const MONDAY = '2027-01-04T17:00:00.000Z'
const TUESDAY = '2027-01-05T17:00:00.000Z'
const MONDAY_LATER = '2027-01-04T17:05:00.000Z'

describe('TurnRepository', () => {
  let database: SqlDatabase
  let turns: TurnRepository
  let now: string
  const findCountFrom = () => new QueueStateRepository(database).find().countFrom

  beforeEach(() => {
    now = '2027-01-04T17:00:10.000Z'
    database = openTestDatabase()
    turns = new TurnRepository(database, () => Date.parse(now))
  })

  describe('open', () => {
    it('saves and returns the turn, and counts from now', () => {
      const turn = turns.open(MONDAY)

      expect(turn).toEqual({
        dueAt: MONDAY,
        openedAt: '2027-01-04T17:00:10.000Z',
        firstTryAt: null,
        nextTryAt: null,
        waitsFor: null,
        trouble: null,
        troubleSince: null,
        outcome: null,
        postId: null,
        endedAt: null,
      })
      expect(turns.find()).toEqual(turn)
      expect(findCountFrom()).toBe('2027-01-04T17:00:10.000Z')
    })

    it('replaces a turn that is open', () => {
      turns.open(MONDAY)

      turns.open(TUESDAY)

      expect(turns.find()?.dueAt).toBe(TUESDAY)
    })

    it.each<[TurnOutcome, string | null]>([
      ['unsent', '2027-01-04T17:00:10.000Z'],
      ['published', null],
    ])('after one that ended as %s, has trouble since %s', (outcome, since) => {
      turns.open(MONDAY)
      turns.saveTrouble(MONDAY, 'Could not reach Immich.')
      turns.end(MONDAY, outcome, null)
      now = TUESDAY

      expect(turns.open(TUESDAY)).toMatchObject({ trouble: null, troubleSince: since })
    })

    it('saves neither the turn nor the count when the count cannot be saved', () => {
      database.exec(`CREATE TRIGGER no_count BEFORE INSERT ON queue_state
        BEGIN SELECT RAISE(ABORT, 'Disk full'); END`)

      expect(() => turns.open(MONDAY)).toThrow('Disk full')

      expect(turns.find()).toBeNull()
      expect(findCountFrom()).toBeNull()
    })
  })

  describe('when the turn is open', () => {
    beforeEach(() => turns.open(MONDAY))

    it('saves the first try and the next one', () => {
      turns.saveTry(MONDAY, now, MONDAY_LATER)

      expect(turns.find()).toMatchObject({ firstTryAt: now, nextTryAt: MONDAY_LATER })
      expect(turns.isOpen(MONDAY)).toBe(true)
    })

    it('saves the next try alone, with what it waits for', () => {
      turns.saveNextTry(MONDAY, MONDAY_LATER, 'edit')

      expect(turns.find()).toMatchObject({
        firstTryAt: null,
        nextTryAt: MONDAY_LATER,
        waitsFor: 'edit',
      })
    })

    it('keeps the time of the first trouble, and the words of the last', () => {
      turns.saveTrouble(MONDAY, 'Could not reach Immich.')
      now = MONDAY_LATER

      turns.saveTrouble(MONDAY, 'Immich answered 500.')

      expect(turns.find()).toMatchObject({
        waitsFor: 'server',
        trouble: 'Immich answered 500.',
        troubleSince: '2027-01-04T17:00:10.000Z',
      })
    })

    it('waits for nothing any more once a try is saved', () => {
      turns.saveTrouble(MONDAY, 'Could not reach Immich.')

      turns.saveTry(MONDAY, now, null)

      expect(turns.find()?.waitsFor).toBeNull()
    })

    it('ends with its outcome, its post and the time', () => {
      turns.end(MONDAY, 'published', 12)

      expect(turns.find()).toMatchObject({ outcome: 'published', postId: 12, endedAt: now })
    })
  })

  it.each([
    ['has ended', () => turns.end(MONDAY, 'closed', null)],
    ['is for another posting time', () => turns.open(TUESDAY)],
  ])('changes nothing when the turn %s', (_, prepareFn) => {
    turns.open(MONDAY)
    prepareFn()
    const before = turns.find()

    turns.saveTry(MONDAY, now, MONDAY_LATER)
    turns.saveNextTry(MONDAY, MONDAY_LATER, 'edit')
    turns.saveTrouble(MONDAY, 'Could not reach Immich.')
    turns.end(MONDAY, 'published', 12)

    expect(turns.find()).toEqual(before)
    expect(turns.isOpen(MONDAY)).toBe(false)
  })
})
