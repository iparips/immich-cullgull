import { describe, expect, it } from 'vitest'
import { RestSelection } from '../rest-selection'

describe('RestSelection', () => {
  const selection = new RestSelection(['a', 'b', 'c'], new Set(['b']))

  it('leaves out a selected photo on toggle', () => {
    expect(selection.toggle('a').leftOutIds).toEqual(new Set(['b', 'a']))
  })

  it('selects a left-out photo again on toggle', () => {
    expect(selection.toggle('b').leftOutIds).toEqual(new Set())
  })

  it('returns the photos not left out from getSelectedIds', () => {
    expect(selection.getSelectedIds()).toEqual(['a', 'c'])
  })

  it('leaves out photos in no other album, and those taken out, from getSelectedIdsInOtherAlbums', () => {
    const names = { a: ['Photo Frame'], b: ['Photo Frame'] }

    expect(selection.getSelectedIdsInOtherAlbums(names)).toEqual(['a'])
  })
})
