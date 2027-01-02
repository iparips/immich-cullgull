// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { HashtagLine } from '../hashtag-line'

describe('HashtagLine', () => {
  describe('build', () => {
    it.each([
      ['gives each tag one #', ['tram', '#night', '##sea_side'], '#tram #night #sea_side'],
      ['drops a tag with a space or a hyphen', ['night market', 'night-market', 'sea'], '#sea'],
      ['drops a tag of digits alone', ['2026', 'sea2026'], '#sea2026'],
      ['keeps the first of two that differ only in case', ['Tram', 'tram'], '#Tram'],
      ['keeps a tag in another script', ['elétrico', 'रात'], '#elétrico #रात'],
      ['is empty when no tag is left', ['', '#'], ''],
    ])('%s', (_, hashtags, line) => {
      expect(HashtagLine.build(hashtags)).toBe(line)
    })
  })
})
