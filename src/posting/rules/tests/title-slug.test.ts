import { describe, expect, it } from 'vitest'
import { TitleSlug } from '../title-slug'

describe('TitleSlug', () => {
  describe('build', () => {
    it.each([
      ['Night market', 'night-market'],
      ['Café  del/Mar!', 'cafe-del-mar'],
      ['हिन्दी गली', 'हिन्दी-गली'],
      ['Øresund', 'øresund'],
      ['Night ❤️ market ❤️', 'night-market'],
      ['1️⃣ tram', '1-tram'],
      ['!!!', ''],
    ])('turns %s into "%s"', (title, slug) => {
      expect(TitleSlug.build(title)).toBe(slug)
    })
  })
})
