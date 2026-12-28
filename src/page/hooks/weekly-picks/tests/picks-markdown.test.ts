import { describe, expect, it } from 'vitest'
import { aPick, aQuote, someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import { PicksMarkdown } from '../picks-markdown'

const build = (fields: Parameters<typeof someWeeklyPicks>[0]) =>
  PicksMarkdown.build(PicksMarkdown.buildLines(someWeeklyPicks(fields)))

describe('PicksMarkdown', () => {
  describe('build', () => {
    it('writes the tag, then one bullet per pick', () => {
      const picks = [
        aPick({ name: 'Example Book', summary: 'A made-up novel.' }),
        aPick({ name: 'Example Film', summary: 'A made-up film.' }),
      ]

      expect(build({ picks })).toBe(
        '#picks\n- Example Book: A made-up novel.\n- Example Film: A made-up film.',
      )
    })

    it('writes the quotes under their own tag, after a blank line', () => {
      const picks = [aPick({ name: 'Example Book', summary: 'A made-up novel.' })]
      const quotes = [aQuote({ text: 'Made-up words.', author: 'A. Speaker' })]

      expect(build({ picks, quotes })).toBe(
        '#picks\n- Example Book: A made-up novel.\n\n#quotes\n- "Made-up words." - A. Speaker',
      )
    })

    it('leaves out the picks when there are only quotes, and the dash with no author', () => {
      const quotes = [aQuote({ text: 'Made-up words.', author: null })]

      expect(build({ quotes })).toBe('#quotes\n- "Made-up words."')
    })

    it.each([
      [
        'the address, though there is a source',
        'https://example.org/a',
        'The Times',
        ' (https://example.org/a)',
      ],
      ['the source when there is no address', null, 'The Times', ' (The Times)'],
      ['nothing when there is neither', null, null, ''],
    ])('puts in the brackets %s', (_, address, source, expected) => {
      const picks = [aPick({ name: 'Book', summary: 'A novel.', address, source })]
      const quotes = [aQuote({ text: 'Words.', author: null, address, source })]

      expect(build({ picks, quotes })).toBe(
        `#picks\n- Book: A novel.${expected}\n\n#quotes\n- "Words."${expected}`,
      )
    })

    it('escapes each markdown character in every text', () => {
      const picks = [aPick({ name: 'C# \\ `a`', summary: '*b* _c_ [d]', source: '<e> $f$ ~g~' })]
      const quotes = [aQuote({ text: '#h', author: '_i_', source: '*j*' })]

      expect(build({ picks, quotes }).split('\n')).toEqual([
        '#picks',
        '- C\\# \\\\ \\`a\\`: \\*b\\* \\_c\\_ \\[d\\] (\\<e> \\$f\\$ \\~g\\~)',
        '',
        '#quotes',
        '- "\\#h" - \\_i\\_ (\\*j\\*)',
      ])
    })

    it('escapes a pair of = or %, and leaves a single one', () => {
      const picks = [aPick({ name: 'a==b=c', summary: '5% off %%now' })]

      expect(build({ picks })).toBe('#picks\n- a\\==b=c: 5% off \\%%now')
    })

    it('leaves the address as it is', () => {
      const address = 'https://example.org/a_b#c~d'
      const picks = [aPick({ name: 'Book', summary: 'A novel.', address })]

      expect(build({ picks })).toBe(`#picks\n- Book: A novel. (${address})`)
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

      expect(lines.map(({ photoIds }) => photoIds)).toEqual([[], ['a', 'b'], [], [], ['c']])
    })
  })
})
