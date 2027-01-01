import { expect, it } from 'vitest'
import { CharacterCount } from '../character-count'

it('counts an emoji of one code point as one in CharacterCount.count', () => {
  expect(CharacterCount.count('tram 🚋')).toBe(6)
})
