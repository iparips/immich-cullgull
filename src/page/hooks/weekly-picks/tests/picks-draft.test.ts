import { describe, expect, it } from 'vitest'
import { aPick, aQuote, someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import { PicksDraft } from '../picks-draft'

const start = () =>
  PicksDraft.start(
    someWeeklyPicks({
      picks: [aPick({ name: 'Book', points: ['a novel'], photoIds: ['a', 'b'] })],
      quotes: [aQuote({ text: 'Words.', photoIds: ['c'] })],
      nothingFoundIds: ['d'],
      unusableIds: ['e'],
    }),
  )

describe('PicksDraft', () => {
  it('starts with every pick and quote, and excludes no screenshot', () => {
    const draft = start()

    expect(draft.text).toBe('Book\n- a novel\n\n"Words."')
    expect(draft.photoIds).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(draft.excludedIds).toEqual([])
  })

  describe('write', () => {
    it('changes that text alone, and keeps the same screenshots', () => {
      const draft = start().write(0, 'My own words')

      expect(draft.text).toBe('My own words\n\n"Words."')
      expect(draft.photoIds).toEqual(['a', 'b', 'c', 'd', 'e'])
    })

    it('copies no text left blank, but keeps it and its screenshots', () => {
      const draft = start().write(0, ' \n')

      expect(draft.text).toBe('"Words."')
      expect(draft.photoIds).toEqual(start().photoIds)
      expect(draft.entries).toHaveLength(2)
    })
  })

  describe('exclude', () => {
    it('keeps a text, as the user changed it, while another of its screenshots is left', () => {
      const draft = start().write(0, 'My book').exclude('a')

      expect(draft.text).toBe('My book\n\n"Words."')
      expect(draft.photoIds).toEqual(['b', 'c', 'd', 'e'])
      expect(draft.excludedIds).toEqual(['a'])
    })

    it('takes a text out with the last of its screenshots', () => {
      const draft = start().exclude('a').exclude('b')

      expect(draft.text).toBe('"Words."')
      expect(draft.entries).toHaveLength(1)
      expect(draft.excludedIds).toEqual(['a', 'b'])
    })

    it('takes the screenshot out of each part of the weekly picks', () => {
      const draft = ['a', 'c', 'd', 'e'].reduce((last, id) => last.exclude(id), start())

      const left = someWeeklyPicks({
        picks: [aPick({ name: 'Book', points: ['a novel'], photoIds: ['b'] })],
      })
      expect(draft.weeklyPicks).toEqual(left)
    })
  })
})
