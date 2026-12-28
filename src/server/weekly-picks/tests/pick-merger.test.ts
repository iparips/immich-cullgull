// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { JsonQuestion } from '../../../mistral'
import type { WeeklyPick } from '../../../wire/models/weekly-picks'
import { aFakeMistral } from '../../tests/fakes'
import { MergeAnswer } from '../merge-answer'
import { PickMerger } from '../pick-merger'

const aPick = (name: string, fields: Partial<WeeklyPick> = {}): WeeklyPick => ({
  name,
  points: [`About ${name}.`],
  source: null,
  address: null,
  photoIds: [`photo-of-${name}`],
  ...fields,
})

describe('PickMerger', () => {
  describe('mergeRepeats', () => {
    const { signal } = new AbortController()
    let mistral: ReturnType<typeof aFakeMistral>
    let merger: PickMerger

    beforeEach(() => {
      mistral = aFakeMistral()
      merger = new PickMerger(mistral.sender)
    })

    it('returns one pick as merged, and asks nothing', async () => {
      const picks = [aPick('Book')]

      const merged = await merger.mergeRepeats(picks, signal)

      expect(mistral.askForJson).not.toHaveBeenCalled()
      expect(merged).toEqual({ picks, isMerged: true })
    })

    describe('when there are several', () => {
      const picks = [
        aPick('Film'),
        aPick('Book'),
        aPick('Lamp'),
        aPick('The Book', { source: 'The Example Times', address: 'https://example.org/1' }),
        aPick('Book again', { source: 'Example Post', address: 'https://example.org/2' }),
      ]

      it('asks with their numbers, names and points alone', async () => {
        mistral.askForJson.mockResolvedValue({ repeats: [] })

        await merger.mergeRepeats(picks.slice(2, 4), signal)

        expect(mistral.askForJson).toHaveBeenCalledWith(
          new JsonQuestion(
            MergeAnswer.INSTRUCTIONS,
            {
              text: JSON.stringify([
                { number: 1, name: 'Lamp', points: ['About Lamp.'] },
                { number: 2, name: 'The Book', points: ['About The Book.'] },
              ]),
            },
            'repeats',
            MergeAnswer.SCHEMA,
          ),
          signal,
        )
      })

      it("puts a merged pick in the first one's place, with every screenshot and the first source and address, and keeps the rest", async () => {
        mistral.askForJson.mockResolvedValue({
          repeats: [{ numbers: [5, 2, 4], name: 'Book', points: ['A made-up novel.'] }],
        })

        expect(await merger.mergeRepeats(picks, signal)).toEqual({
          picks: [
            picks[0],
            {
              name: 'Book',
              points: ['A made-up novel.'],
              source: 'The Example Times',
              address: 'https://example.org/1',
              photoIds: ['photo-of-Book', 'photo-of-The Book', 'photo-of-Book again'],
            },
            picks[2],
          ],
          isMerged: true,
        })
      })

      it('gives a merged pick no source or address when none of its entries has one', async () => {
        const repeat = { numbers: [1, 2], name: 'Film', points: ['A made-up film.'] }
        mistral.askForJson.mockResolvedValue({ repeats: [repeat] })

        const merged = await merger.mergeRepeats(picks.slice(0, 2), signal)

        expect(merged.picks).toEqual([
          {
            name: 'Film',
            points: ['A made-up film.'],
            source: null,
            address: null,
            photoIds: ['photo-of-Film', 'photo-of-Book'],
          },
        ])
      })

      it('returns them unchanged and unmerged when the answer breaks a rule', async () => {
        mistral.askForJson.mockResolvedValue(null)

        expect(await merger.mergeRepeats(picks, signal)).toEqual({ picks, isMerged: false })
      })
    })
  })
})
