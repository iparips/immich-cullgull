import { describe, expect, it } from 'vitest'
import { AlbumChange } from '../album-change'

const BEACH = { id: 'album-2', name: 'Beach' }
const PRINTS = { id: 'album-3', name: 'Prints' }

describe('AlbumChange', () => {
  describe('applyTo', () => {
    describe('when photos are now in the album', () => {
      const change = new AlbumChange(BEACH, ['a', 'b'], true)

      it('adds it after the others, and to a photo that had none', () => {
        expect(change.applyTo({ a: [PRINTS] })).toEqual({ a: [PRINTS, BEACH], b: [BEACH] })
      })

      it('keeps the same list for a photo already in it', () => {
        const otherAlbums = { a: [BEACH, PRINTS] }

        expect(change.applyTo(otherAlbums).a).toBe(otherAlbums.a)
      })

      it('adds it beside another album with the same name', () => {
        const namesake = { id: 'album-9', name: 'Beach' }

        expect(change.applyTo({ a: [namesake] }).a).toEqual([namesake, BEACH])
      })
    })

    describe('when photos are now out of the album', () => {
      const change = new AlbumChange(BEACH, ['a'], false)

      it('takes it off, and keeps the others', () => {
        expect(change.applyTo({ a: [BEACH, PRINTS] })).toEqual({ a: [PRINTS] })
      })

      it('keeps the same list for a photo that was not in it', () => {
        const otherAlbums = { a: [PRINTS] }

        expect(change.applyTo(otherAlbums).a).toBe(otherAlbums.a)
      })
    })

    it('keeps the same list for a photo that is not in the change', () => {
      const otherAlbums = { a: [PRINTS], b: [PRINTS] }

      expect(new AlbumChange(BEACH, ['a'], true).applyTo(otherAlbums).b).toBe(otherAlbums.b)
    })
  })
})
