import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { CullAlbum } from '../cull-album'

describe('CullAlbum', () => {
  const plain = aPhoto({ id: 'plain' })
  const picked = aPhoto({ id: 'picked' })
  const lookedAt = aPhoto({ id: 'looked-at' })
  const video = aPhoto({ id: 'video', isVideo: true })
  const photos = [plain, picked, lookedAt, video]
  const album = new CullAlbum(photos, new Set(['picked']), new Set(['looked-at']))

  it('leaves videos, picks and looked-at photos out of getUnculledPhotos', () => {
    expect(album.getUnculledPhotos()).toEqual([plain])
  })

  it('includes videos and looked-at photos in getUnpickedIds', () => {
    expect(album.getUnpickedIds()).toEqual(['plain', 'looked-at', 'video'])
  })

  it('adds the photo when setPicked picks it', () => {
    expect(album.setPicked('plain', true).pickedIds).toEqual(new Set(['picked', 'plain']))
  })

  it('drops the photo when setPicked unpicks it', () => {
    expect(album.setPicked('picked', false).pickedIds).toEqual(new Set())
  })

  it('keeps the earlier looked-at photos and adds these on markLookedAt', () => {
    expect(album.markLookedAt(['plain']).lookedAtIds).toEqual(new Set(['looked-at', 'plain']))
  })

  it('drops the photos and any picks on them on remove', () => {
    expect(album.remove(['picked', 'video'])).toEqual(
      new CullAlbum([plain, lookedAt], new Set(), new Set(['looked-at'])),
    )
  })
})
