import { describe, expect, it } from 'vitest'
import { PostPhoto } from '../../groups/models/post-photo'
import { aFoundPhoto } from '../../testUtils/a-found-photo'
import { aPost } from '../../testUtils/a-post'
import { ApprovedPhotos } from '../approved-photos'

const a = aFoundPhoto({ assetId: 'a' })
const b = aFoundPhoto({ assetId: 'b' })
const c = aFoundPhoto({ assetId: 'c' })
const hold = (...photos: (typeof a)[]) =>
  ApprovedPhotos.buildFrom(aPost({ photos: photos.map((photo) => new PostPhoto(photo, '')) }))

describe('ApprovedPhotos', () => {
  describe('describeChange', () => {
    it('gives null for the same pictures in another order, with other names and tags', () => {
      const renamed = { ...a, fileName: 'other.jpg', otherTags: ['cullgull/2026-12/boats'] }

      expect(hold(a, b).describeChange(hold(b, renamed))).toBeNull()
    })

    it.each([
      ['A photo joined it.', hold(a, b, c)],
      ['A photo left it.', hold(a)],
      ['A photo was edited.', hold(a, { ...b, pictureVersion: 'BBBB' })],
      ['Its photos changed.', hold(a, c)],
      ['None of its photos is in the album now.', hold()],
    ])('says "%s" when that is what changed', (reason, now) => {
      expect(hold(a, b).describeChange(now)).toBe(reason)
    })
  })
})
