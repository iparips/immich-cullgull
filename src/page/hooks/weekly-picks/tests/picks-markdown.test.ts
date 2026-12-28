import { describe, expect, it } from 'vitest'
import { aPick, aQuote, someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import { PicksMarkdown } from '../picks-markdown'

const build = (fields: Parameters<typeof someWeeklyPicks>[0]) =>
  PicksMarkdown.build(PicksMarkdown.buildLines(someWeeklyPicks(fields)))

describe('PicksMarkdown', () => {
  describe('build', () => {
    it('writes each name over its points, with a blank line between picks', () => {
      const picks = [
        aPick({ name: 'Example Book - A. Writer', points: ['a novel', 'about fog'] }),
        aPick({ name: 'Example Film', points: ['a made-up film'] }),
      ]

      expect(build({ picks })).toBe(
        'Example Book - A. Writer\n- a novel\n- about fog\n\nExample Film\n- a made-up film',
      )
    })

    it('writes the quotes each on a line of its own, after a blank line', () => {
      const picks = [aPick({ name: 'Example Book', points: ['a novel'] })]
      const quotes = [aQuote({ text: 'Made-up words.', author: 'A. Speaker' })]

      expect(build({ picks, quotes })).toBe(
        'Example Book\n- a novel\n\n"Made-up words." - A. Speaker',
      )
    })

    it('leaves out the picks when there are only quotes, and the dash with no author', () => {
      const quotes = [aQuote({ text: 'Made-up words.', author: null })]

      expect(build({ quotes })).toBe('"Made-up words."')
    })

    it.each([
      [
        'the address, though there is a source',
        'https://example.org/a',
        'The Times',
        'https://example.org/a',
      ],
      ['the source when there is no address', null, 'The Times', 'The Times'],
      ['nothing when there is neither', null, null, null],
    ])(
      'puts above the points, and in the brackets of a quote, %s',
      (_, address, source, expected) => {
        const picks = [aPick({ name: 'Book', points: ['a novel'], address, source })]
        const quotes = [aQuote({ text: 'Words.', author: null, address, source })]

        const bullet = expected === null ? '' : `- ${expected}\n`
        const brackets = expected === null ? '' : ` (${expected})`
        expect(build({ picks, quotes })).toBe(`Book\n${bullet}- a novel\n\n"Words."${brackets}`)
      },
    )

    it('escapes each markdown character in every text', () => {
      const picks = [aPick({ name: 'C# \\ `a`', points: ['*b* _c_ [d]'], source: '<e> $f$ ~g~' })]
      const quotes = [aQuote({ text: '#h', author: '_i_', source: '*j*' })]

      expect(build({ picks, quotes }).split('\n')).toEqual([
        'C\\# \\\\ \\`a\\`',
        '- \\<e> \\$f\\$ \\~g\\~',
        '- \\*b\\* \\_c\\_ \\[d\\]',
        '',
        '"\\#h" - \\_i\\_ (\\*j\\*)',
      ])
    })

    it('escapes a pair of = or %, and leaves a single one', () => {
      const picks = [aPick({ name: 'a==b=c', points: ['5% off %%now'] })]

      expect(build({ picks })).toBe('a\\==b=c\n- 5% off \\%%now')
    })

    it('leaves the address as it is', () => {
      const address = 'https://example.org/a_b#c~d'
      const picks = [aPick({ name: 'Book', points: ['a novel'], address })]

      expect(build({ picks })).toBe(`Book\n- ${address}\n- a novel`)
    })
  })

  describe('buildLines', () => {
    it('gives none when there are no picks and no quotes', () => {
      expect(PicksMarkdown.buildLines(someWeeklyPicks())).toEqual([])
    })

    it('gives each line the IDs of its own screenshots', () => {
      const picks = [aPick({ photoIds: ['a', 'b'] })]
      const quotes = [aQuote({ photoIds: ['c'] })]

      const lines = PicksMarkdown.buildLines(someWeeklyPicks({ picks, quotes }))

      expect(lines.map(({ photoIds }) => photoIds)).toEqual([['a', 'b'], ['a', 'b'], [], ['c']])
    })
  })
})
