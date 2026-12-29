import { describe, expect, it } from 'vitest'
import { aCullState } from '../../testUtils/a-cull-session'
import { aGroup } from '../../testUtils/a-group'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { CullState } from '../cull-state'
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

    it('puts another photo in its place, looked at as it was, with the mark given', () => {
      const looked = new CullState(state.album.markLookedAt(['a', 'b']), state.groups, 0)

      const replaced = new PhotoReplacement('b', aPhoto({ id: 'z' }), 'none').applyTo(looked)

      expect(replaced.album.photos).toEqual([photos[0], photos[2], aPhoto({ id: 'z' })])
      expect(replaced.album.pickedIds).toEqual(new Set())
      expect(replaced.album.lookedAtIds).toEqual(new Set(['a', 'z']))
      expect(replaced.groups).toEqual([{ ...groups[0], photoIds: ['a', 'z'] }])
      expect(replaced.currentIndex).toBe(0)
    })

    it('lists a new photo once that is in the album already', () => {
      const replaced = new PhotoReplacement('b', photos[0], 'culled').applyTo(state)

      expect(replaced.album.photos).toEqual([photos[0], photos[2]])
      expect(replaced.album.culledIds).toEqual(new Set(['a']))
    })

    it('leaves the state as it is for a photo the album does not hold', () => {
      const replacement = new PhotoReplacement('z', aPhoto({ id: 'z' }), 'none')

      expect(replacement.applyTo(state)).toBe(state)
    })
  })
})
