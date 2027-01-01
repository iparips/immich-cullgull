// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { PhotoFileName } from '../photo-file-name'

describe('PhotoFileName', () => {
  describe('build', () => {
    it.each([
      ['2026-12/lisbon-trams', 1, '2026-12-lisbon-trams-1.jpg'],
      ['2026-12/東京 "夜"', 12, '2026-12--------12.jpg'],
    ])('names photo of %s, %i as %s', (groupName, position, fileName) => {
      expect(PhotoFileName.build(groupName, position)).toBe(fileName)
    })
  })
})
