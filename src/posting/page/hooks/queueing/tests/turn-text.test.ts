import { describe, expect, it } from 'vitest'
import type { TurnView } from '../../../../wire/models/queue-view'
import { ZonedTimes } from '../../../zoned-times'
import { TurnText } from '../turn-text'

const DUE = 'Fri 1 January 2027, 18:00 Europe/Paris (UTC+1)'
const text = new TurnText(new ZonedTimes('Europe/Paris'))

/** Of Harbour fog, opened on time and waiting for nothing. */
const aTurn = (fields: Partial<TurnView>): TurnView => ({
  dueAt: '2027-01-01T17:00:00.000Z',
  openedAt: '2027-01-01T17:00:00.000Z',
  nextTryAt: null,
  waitsFor: null,
  trouble: null,
  troubleSince: null,
  outcome: null,
  postId: 12,
  name: 'Harbour fog',
  endedAt: null,
  ...fields,
})
const write = (fields: Partial<TurnView>) => {
  const line = text.describe(aTurn(fields))
  return line && { text: `${line.before}[${line.name}]${line.after}`, warns: line.warns }
}

describe('TurnText', () => {
  describe('while the turn is open', () => {
    const nextTryAt = '2027-01-01T17:30:00.000Z'
    const trouble = 'Could not reach pixelfed.example.'

    it('says what the group waits for, and until when', () => {
      expect(write({ waitsFor: 'server', nextTryAt, trouble })).toEqual({
        text: '[Harbour fog] has not gone out yet. Could not reach pixelfed.example. Cullgull tries again on Fri 1 January 2027, 18:30 Europe/Paris (UTC+1).',
        warns: true,
      })
    })

    it('speaks of the next group when none was tried yet', () => {
      const fields = { waitsFor: 'server', nextTryAt, trouble, name: null, postId: null } as const

      expect(write(fields)?.text).toBe(
        'The next group[] has not gone out yet. Could not reach pixelfed.example. Cullgull tries again on Fri 1 January 2027, 18:30 Europe/Paris (UTC+1).',
      )
    })

    it('says that it waits for an edit, without a warning', () => {
      expect(write({ waitsFor: 'edit', nextTryAt })).toEqual({
        text: 'The next group[] was changed just now. It goes out on Fri 1 January 2027, 18:30 Europe/Paris (UTC+1), unless it changes again.',
        warns: false,
      })
    })

    it('says nothing while it waits for nothing', () => {
      expect(write({ nextTryAt })).toBeNull()
    })
  })

  describe('when the group was published', () => {
    const endedAt = '2027-01-01T17:20:00.000Z'
    const published =
      '[Harbour fog] was published on Fri 1 January 2027, 18:20 Europe/Paris (UTC+1).'

    it('says when', () => {
      const openedAt = '2027-01-01T17:05:00.000Z'

      expect(write({ outcome: 'published', openedAt, endedAt })).toEqual({
        text: published,
        warns: false,
      })
    })

    it('adds that Cullgull was not running when it opened over five minutes late', () => {
      const openedAt = '2027-01-01T17:05:01.000Z'

      expect(write({ outcome: 'published', openedAt, endedAt })?.text).toBe(
        `Cullgull was not running on ${DUE}. ${published}`,
      )
    })
  })

  it.each<[TurnView['outcome'], string]>([
    ['refused', `[Harbour fog] was not published on ${DUE}. Open it to see why.`],
    [
      'unknown',
      `Cullgull does not know whether [Harbour fog] was published on ${DUE}. Open it to check.`,
    ],
    ['none', `No group went out on ${DUE}. None of them could. Each says why under Groups.[]`],
  ])('warns when it ended as %s', (outcome, expected) => {
    expect(write({ outcome })).toEqual({ text: expected, warns: true })
  })

  it('says what kept every group back, and since when', () => {
    const trouble = 'Could not reach Immich at http://immich.example'
    const troubleSince = '2026-12-30T17:00:00.000Z'

    expect(write({ outcome: 'unsent', trouble, troubleSince })).toEqual({
      text: `No group went out on ${DUE}. Could not reach Immich at http://immich.example. This has lasted since Wed 30 December 2026, 18:00 Europe/Paris (UTC+1). The first group goes out at the next posting time.[]`,
      warns: true,
    })
  })

  it.each(['access', 'closed'] as const)('says nothing when it ended as %s', (outcome) => {
    expect(write({ outcome })).toBeNull()
  })
})
