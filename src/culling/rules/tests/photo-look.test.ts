import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { PhotoLook } from '../photo-look'

/** Averages in three bytes, then the shape and colour scales in two, then the waves. */
const look = (...bytes: number[]) =>
  PhotoLook.build(aPhoto({ thumbhash: btoa(String.fromCharCode(...bytes)) }))!
/** The strongest lightness waves, 7 by 5, all at one height. */
const waves = (byte: number) => look(0x10, 0x08, 0x7e, 0x05, 0x80, ...Array(20).fill(byte))

describe('PhotoLook', () => {
  it('is null when Immich has no thumbhash', () => {
    expect(PhotoLook.build(aPhoto({ thumbhash: null }))).toBeNull()
  })

  describe('isLike', () => {
    it.each([
      ['a slightly lighter photo', look(0x11, 0x08, 0x02, 0x07, 0x00), true],
      ['a much lighter photo', look(0x30, 0x08, 0x02, 0x07, 0x00), false],
      ['a photo of another colour', look(0x90, 0x0f, 0x02, 0x07, 0x00), false],
    ])('compares the averages with those of %s', (_, other, expected) => {
      expect(look(0x10, 0x08, 0x02, 0x07, 0x00).isLike(other)).toBe(expected)
    })

    it('tells photos apart by their shapes when their averages are the same', () => {
      expect(waves(0xff).isLike(waves(0xff))).toBe(true)
      expect(waves(0xff).isLike(waves(0x00))).toBe(false)
    })

    it('skips the opacity byte of a photo with transparency', () => {
      const clear = (opacity: number) => look(0x10, 0x08, 0xfe, 0x05, 0x80, opacity, 0xff, 0xff)

      expect(clear(0x00).isLike(clear(0xff))).toBe(true)
    })
  })
})
