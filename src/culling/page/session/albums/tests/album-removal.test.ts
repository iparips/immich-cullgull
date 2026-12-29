import { describe, expect, it } from 'vitest'
import { AlbumRemoval } from '../album-removal'

const BEACH = { id: 'album-2', name: 'Beach' }

describe('AlbumRemoval', () => {
  describe('without', () => {
    const removal = new AlbumRemoval(BEACH, ['a', 'b', 'c'], true)

    it('keeps the photos not given, and the rest as it was', () => {
      expect(removal.without(['a', 'x'])).toEqual({
        album: BEACH,
        photoIds: ['b', 'c'],
        isFromOpenAlbum: true,
      })
    })

    it('returns null when every photo is given', () => {
      expect(removal.without(['c', 'b', 'a'])).toBeNull()
    })
  })
})
