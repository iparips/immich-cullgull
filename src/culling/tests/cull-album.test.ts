import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { CullAlbum } from '../cull-album'

describe('CullAlbum', () => {
  const plain = aPhoto({ id: 'plain' })
  const picked = aPhoto({ id: 'picked' })
  const lookedAt = aPhoto({ id: 'looked-at' })
  const video = aPhoto({ id: 'video', isVideo: true })
  const culled = aPhoto({ id: 'culled' })
  const photos = [plain, picked, lookedAt, video, culled]
  const album = new CullAlbum(
    photos,
    new Set(['picked']),
    new Set(['looked-at']),
    new Set(['culled']),
  )

  it('leaves videos, picks, culls and looked-at photos out of getPhotosToGroup', () => {
    expect(album.getPhotosToGroup()).toEqual([plain])
  })

  it('offers a picked favourite in getPhotosToGroup until it is looked at', () => {
    const favourite = aPhoto({ id: 'favourite', isFavourite: true })
    const unseen = new CullAlbum([favourite], new Set(['favourite']), new Set(), new Set())

    expect(unseen.getPhotosToGroup()).toEqual([favourite])
    expect(unseen.markLookedAt(['favourite']).getPhotosToGroup()).toEqual([])
  })

  it('returns every photo from getListedPhotos, or the unpicked and the one shown', () => {
    const getIds = (isUnpickedOnly: boolean, shownId: string | null) =>
      album.getListedPhotos(isUnpickedOnly, shownId).map(({ id }) => id)

    expect(getIds(false, null)).toEqual(['plain', 'picked', 'looked-at', 'video', 'culled'])
    expect(getIds(true, null)).toEqual(['plain', 'looked-at', 'video', 'culled'])
    expect(getIds(true, 'picked')).toEqual(['plain', 'picked', 'looked-at', 'video', 'culled'])
  })

  it('includes videos, looked-at and culled photos in getUnpickedIds', () => {
    expect(album.getUnpickedIds()).toEqual(['plain', 'looked-at', 'video', 'culled'])
  })

  it.each([
    ['plain', 'picked', ['picked', 'plain'], ['culled']],
    ['picked', 'none', [], ['culled']],
    ['picked', 'culled', [], ['culled', 'picked']],
    ['culled', 'picked', ['picked', 'culled'], []],
  ] as const)(
    'gives a photo one mark at most when setMark makes %s %s',
    (id, mark, picks, culls) => {
      const { pickedIds, culledIds } = album.setMark(id, mark)

      expect(pickedIds).toEqual(new Set(picks))
      expect(culledIds).toEqual(new Set(culls))
    },
  )

  it.each([
    ['plain', 'culled', 'culled'],
    ['picked', 'culled', 'culled'],
    ['picked', 'picked', 'none'],
    ['culled', 'culled', 'none'],
  ] as const)('toggles %s with %s to %s in getToggledMark', (id, mark, expected) => {
    expect(album.getToggledMark(id, mark)).toBe(expected)
  })

  it('goes back to picked when the cull comes off a favourite', () => {
    const favourite = aPhoto({ id: 'favourite', isFavourite: true })
    const culledOnly = new CullAlbum([favourite], new Set(), new Set(), new Set(['favourite']))

    expect(culledOnly.getToggledMark('favourite', 'culled')).toBe('picked')
  })

  it('keeps the earlier looked-at photos and adds these on markLookedAt', () => {
    expect(album.markLookedAt(['plain']).lookedAtIds).toEqual(new Set(['looked-at', 'plain']))
  })

  it('drops the photos and any marks on them on remove', () => {
    expect(album.remove(['picked', 'video', 'culled'])).toEqual(
      new CullAlbum([plain, lookedAt], new Set(), new Set(['looked-at']), new Set()),
    )
  })
})
