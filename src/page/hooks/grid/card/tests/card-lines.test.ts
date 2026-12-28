import { describe, expect, it } from 'vitest'
import { CardLines } from '../card-lines'

describe('CardLines', () => {
  describe('build', () => {
    const isShort = (name: string) => name.length <= 6
    const build = (names: string[], lineCount: number) => CardLines.build(names, lineCount, isShort)

    it('puts the first short name beside "Also in:", and the others below in their order', () => {
      expect(build(['Weekend walks', 'Prints', 'Family dinners', 'Beach'], 4)).toEqual([
        'Also in: - Prints',
        '- Weekend walks',
        '- Family dinners',
        '- Beach',
      ])
    })

    it('has "Also in:" alone on the first line when no name is short', () => {
      expect(build(['Weekend walks', 'Family dinners'], 3)).toEqual([
        'Also in:',
        '- Weekend walks',
        '- Family dinners',
      ])
    })

    it('ends with the count of those left out when one line is missing', () => {
      expect(build(['Weekend walks', 'Prints', 'Family dinners', 'Beach'], 3)).toEqual([
        'Also in: - Prints',
        '- Weekend walks',
        'and 2 more',
      ])
    })

    it('counts the albums when there is one line', () => {
      expect(build(['Prints', 'Beach'], 1)).toEqual(['In 2 other albums'])
    })

    it('counts the albums when there are two lines and no short name', () => {
      expect(build(['Weekend walks', 'Family dinners'], 2)).toEqual(['In 2 other albums'])
    })

    it('shows a short name, then the count, when there are two lines', () => {
      expect(build(['Weekend walks', 'Prints', 'Beach'], 2)).toEqual([
        'Also in: - Prints',
        'and 2 more',
      ])
    })
  })
})
