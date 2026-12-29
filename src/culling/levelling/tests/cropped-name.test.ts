// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { CroppedName } from '../cropped-name'

describe('CroppedName', () => {
  describe('build', () => {
    it.each([
      ['IMG_0001.HEIC', 'IMG_0001-cropped.jpg'],
      ['IMG_0001-cropped.jpg', 'IMG_0001-cropped-2.jpg'],
      ['IMG_0001-cropped-2.jpg', 'IMG_0001-cropped-3.jpg'],
      ['IMG_0001', 'IMG_0001-cropped.jpg'],
    ])('names a crop of %s %s', (fileName, name) => {
      expect(CroppedName.build(fileName)).toBe(name)
    })
  })
})
