// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { WeeklyPick } from '../../../wire/models/weekly-picks'
import { aFakeImmich, aFakeMistral } from '../../tests/fakes'
import { PickMerger } from '../pick-merger'
import type { ScreenshotOutcome } from '../screenshot-answer'
import { ScreenshotReader } from '../screenshot-reader'
import { WeeklyPicksReader } from '../weekly-picks-reader'

const settle = () => new Promise((resolveFn) => setTimeout(resolveFn, 0))

const aPick = (photoId: string): WeeklyPick => ({
  name: `Thing in ${photoId}`,
  summary: 'A made-up thing.',
  source: null,
  address: null,
  photoIds: [photoId],
})

const listScreenshots = (...ids: string[]) => ids.map((id) => ({ id, isEdited: false }))

describe('WeeklyPicksReader', () => {
  describe('read', () => {
    let screenshotReader: ScreenshotReader
    let pickMerger: PickMerger
    let reader: WeeklyPicksReader
    let caller: AbortController

    const listStartedIds = () => vi.mocked(screenshotReader.read).mock.calls.map(([{ id }]) => id)
    const listSignals = () =>
      vi.mocked(screenshotReader.read).mock.calls.map(([, signal]) => signal)

    beforeEach(() => {
      const { sender } = aFakeMistral()
      screenshotReader = new ScreenshotReader(aFakeImmich().imageReader, sender)
      pickMerger = new PickMerger(sender)
      reader = new WeeklyPicksReader(screenshotReader, pickMerger)
      caller = new AbortController()
      vi.spyOn(screenshotReader, 'read')
      vi.spyOn(pickMerger, 'mergeRepeats').mockResolvedValue({ picks: [], isMerged: true })
    })

    describe('when every screenshot is answered', () => {
      const quote = { text: 'Words.', author: null, source: null, address: null, photoIds: ['c'] }

      beforeEach(() => {
        const outcomes: Record<string, ScreenshotOutcome> = {
          a: 'unusable',
          b: { pick: aPick('b') },
          c: { quote },
          d: 'nothing-found',
          e: { pick: aPick('e') },
          f: 'unusable',
        }
        vi.mocked(screenshotReader.read).mockImplementation(({ id }) =>
          Promise.resolve(outcomes[id]),
        )
      })

      it('puts each in one of the four lists, in the order sent, with the picks as merged', async () => {
        vi.mocked(pickMerger.mergeRepeats).mockResolvedValue({
          picks: [aPick('merged')],
          isMerged: false,
        })

        const screenshots = listScreenshots('a', 'b', 'c', 'd', 'e', 'f')
        const weeklyPicks = await reader.read(screenshots, caller.signal)

        expect(pickMerger.mergeRepeats).toHaveBeenCalledWith(
          [aPick('b'), aPick('e')],
          expect.any(AbortSignal),
        )
        expect(weeklyPicks).toEqual({
          picks: [aPick('merged')],
          quotes: [quote],
          nothingFoundIds: ['d'],
          unusableIds: ['a', 'f'],
          isMerged: false,
        })
      })
    })

    it('merges the picks with the signal of the caller, so that cancelling stops it', async () => {
      await reader.read([], caller.signal)

      expect(vi.mocked(pickMerger.mergeRepeats).mock.calls[0][1]).toBe(caller.signal)
    })

    describe('when screenshots are still being read', () => {
      let readings: PromiseWithResolvers<ScreenshotOutcome>[]
      let reading: Promise<unknown>

      beforeEach(async () => {
        readings = []
        vi.mocked(screenshotReader.read).mockImplementation(() => {
          const next = Promise.withResolvers<ScreenshotOutcome>()
          readings.push(next)
          return next.promise
        })
        reading = reader.read(listScreenshots('a', 'b', 'c', 'd', 'e', 'f'), caller.signal)
        reading.catch(() => undefined)
        await settle()
      })

      it('has four read at once, and starts the fifth when one is done', async () => {
        expect(listStartedIds()).toEqual(['a', 'b', 'c', 'd'])

        readings[1].resolve('nothing-found')
        await settle()

        expect(listStartedIds()).toEqual(['a', 'b', 'c', 'd', 'e'])
      })

      it('throws the error of one that fails, aborts the others and starts no more', async () => {
        const error = new Error('refused')

        readings[2].reject(error)

        await expect(reading).rejects.toBe(error)
        await settle()
        expect(listSignals().map(({ aborted }) => aborted)).toEqual([true, true, true, true])
        expect(listStartedIds()).toEqual(['a', 'b', 'c', 'd'])
      })

      it('aborts them when the caller aborts', () => {
        caller.abort()

        expect(listSignals().map(({ aborted }) => aborted)).toEqual([true, true, true, true])
      })
    })
  })
})
