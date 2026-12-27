import { describe, expect, it } from 'vitest'
import { LayerChooser } from '../layer-chooser'
import { aDecodedPhoto } from './fakes'

describe('LayerChooser', () => {
  describe('choose', () => {
    const decoded = aDecodedPhoto(4000)

    it('returns preview when it is wide enough', () => {
      expect(LayerChooser.choose(1440, 1440, decoded)).toBe('preview')
    })

    it('returns half when more than the preview is needed and the half is wide enough', () => {
      expect(LayerChooser.choose(2000, 1440, decoded)).toBe('half')
    })

    it('returns full when more than the half is needed', () => {
      expect(LayerChooser.choose(2001, 1440, decoded)).toBe('full')
    })

    it('returns preview when the opened photo is no wider than it', () => {
      expect(LayerChooser.choose(2000, 1440, aDecodedPhoto(770))).toBe('preview')
    })

    it('returns preview when more is needed and nothing is opened yet', () => {
      expect(LayerChooser.choose(5000, 1440, null)).toBe('preview')
    })
  })
})
