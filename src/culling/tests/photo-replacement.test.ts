import { describe, expect, it } from 'vitest'
import { aCullState } from '../../testUtils/a-cull-session'
import { aGroup } from '../../testUtils/a-group'
import { aPhoto } from '../../testUtils/a-photo'
import { PhotoReplacement } from '../photo-replacement'

describe('PhotoReplacement', () => {
  describe('applyTo', () => {
    const photos = ['a', 'b', 'c'].map((id) => aPhoto({ id }))
    const groups = [aGroup({ photoIds: ['a', 'b'] })]
    const state = aCullState({ photos, pickedIds: ['b'], groups, currentIndex: 0 })

    it('gives an edited photo its new size, in the same place, with its mark and its groups', () => {
      const edited = { ...photos[1], width: 10, height: 20, pictureVersion: 'v2' }

      const replaced = new PhotoReplacement('b', edited, 'picked').applyTo(state)

      expect(replaced.album.photos).toEqual([photos[0], edited, photos[2]])
      expect(replaced.album.pickedIds).toEqual(new Set(['b']))
      expect(replaced.groups).toEqual(groups)
      expect(replaced.currentIndex).toBe(0)
    })

    it('leaves the state as it is for a photo the album does not hold', () => {
      const replacement = new PhotoReplacement('z', aPhoto({ id: 'z' }), 'none')

      expect(replacement.applyTo(state)).toBe(state)
    })
  })
})
