import { describe, expect, it } from 'vitest'
import { PhotoGroup } from '../photo-group'

describe('PhotoGroup', () => {
  const group = new PhotoGroup(['a', 'b', 'c'], new Set(['b']), true)

  it('returns photos in order without the hidden ones from getShownIds', () => {
    expect(group.getShownIds()).toEqual(['a', 'c'])
  })

  it('hides the photo and keeps it in the group on hide', () => {
    expect(group.hide('c')).toEqual(new PhotoGroup(['a', 'b', 'c'], new Set(['b', 'c']), true))
  })

  it('shows every photo on showAll', () => {
    expect(group.showAll()).toEqual(new PhotoGroup(['a', 'b', 'c'], new Set(), true))
  })

  it('drops a hidden photo from the group and from the hidden ones on remove', () => {
    expect(group.remove(['b'])).toEqual(new PhotoGroup(['a', 'c'], new Set(), true))
  })
})
