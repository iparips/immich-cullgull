import { describe, expect, it } from 'vitest'
import { PhotoGroup } from '../photo-group'

describe('PhotoGroup', () => {
  it('gives two groups of the same photos different ids on build', () => {
    const [one, other] = [PhotoGroup.build(['a'], true), PhotoGroup.build(['a'], true)]

    expect(one.id).not.toBe(other.id)
  })

  it('swaps the photo in place, and keeps the id, on replacePhoto', () => {
    expect(new PhotoGroup(['a', 'b', 'c'], true, 'group-1').replacePhoto('b', 'z')).toEqual(
      new PhotoGroup(['a', 'z', 'c'], true, 'group-1'),
    )
  })

  it('drops the photo, and keeps the id, on remove', () => {
    expect(new PhotoGroup(['a', 'b', 'c'], true, 'group-1').remove(['b'])).toEqual(
      new PhotoGroup(['a', 'c'], true, 'group-1'),
    )
  })
})
