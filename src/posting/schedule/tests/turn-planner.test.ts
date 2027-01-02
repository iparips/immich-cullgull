import { describe, expect, it } from 'vitest'
import type { Delivery } from '../../deliveries/models/delivery'
import type { Turn } from '../../queue/models/turn'
import { aDelivery } from '../../testUtils/a-delivery'
import { TurnFacts } from '../models/turn-facts'
import { TurnPlanner } from '../turn-planner'

const NOW = '2027-01-02T17:10:00.000Z'
const AHEAD = '2027-01-02T17:30:00.000Z'
const DUE = '2027-01-02T17:05:00.000Z'

/** Tried once, with the next try due. */
function aTurn(fields: Partial<Turn> = {}): Turn {
  return {
    dueAt: '2027-01-02T17:00:00.000Z',
    openedAt: '2027-01-02T17:00:00.000Z',
    firstTryAt: '2027-01-02T17:00:00.000Z',
    nextTryAt: DUE,
    waitsFor: null,
    trouble: null,
    troubleSince: null,
    outcome: null,
    postId: null,
    endedAt: null,
    ...fields,
  }
}

const plan = (
  turn: Partial<Turn>,
  sent: Delivery | null = null,
  lostPostId: number | null = null,
  isSentQueued = true,
) => TurnPlanner.plan(new TurnFacts(aTurn(turn), sent, lostPostId, isSentQueued), Date.parse(NOW))

const unknown = aDelivery({ state: 'unknown' })
const failedByServer = aDelivery({ state: 'failed', fault: 'server' })

describe('TurnPlanner', () => {
  describe('plan', () => {
    it.each([
      ['published', aDelivery({ state: 'published' })],
      ['refused', aDelivery({ state: 'failed', fault: 'group' })],
      ['access', aDelivery({ state: 'failed', fault: 'access' })],
    ])('ends as %s with the post, also when the next try is ahead', (outcome, sent) => {
      expect(plan({ nextTryAt: AHEAD }, sent)).toEqual({ kind: 'end', outcome, postId: 12 })
    })

    it('ends as unknown when the user took the unknown post out of the Queue', () => {
      expect(plan({ nextTryAt: AHEAD }, unknown, null, false)).toEqual({
        kind: 'end',
        outcome: 'unknown',
        postId: 12,
      })
    })

    it('waits while the post is publishing, also when the next try is due', () => {
      expect(plan({}, aDelivery({ state: 'publishing' }))).toEqual({ kind: 'wait' })
    })

    it('waits while the next try is ahead, also when the post is unknown', () => {
      expect(plan({ nextTryAt: AHEAD }, unknown, 12)).toEqual({ kind: 'wait' })
    })

    it.each([
      ['unknown with its own post', unknown, 12, 12],
      ['unknown with a post of an earlier turn', null, 7, 7],
    ])('after the last try, ends as %s', (_, sent, lostPostId, postId) => {
      expect(plan({ nextTryAt: null }, sent, lostPostId)).toEqual({
        kind: 'end',
        outcome: 'unknown',
        postId,
      })
    })

    it.each([
      ['the post that a server kept from going', failedByServer, 12],
      ['no post when none was sent', null, null],
    ])('after the last try, ends as unsent with %s', (_, sent, postId) => {
      expect(plan({ nextTryAt: null }, sent)).toEqual({ kind: 'end', outcome: 'unsent', postId })
    })

    it('looks for a queued post that is unknown when the next try is due', () => {
      expect(plan({}, null, 7)).toEqual({ kind: 'look', postId: 7 })
    })

    it('tries again when the next try is due', () => {
      expect(plan({}, failedByServer)).toEqual({ kind: 'try' })
    })

    it('tries when there was no try yet', () => {
      expect(plan({ firstTryAt: null, nextTryAt: null })).toEqual({ kind: 'try' })
    })
  })
})
