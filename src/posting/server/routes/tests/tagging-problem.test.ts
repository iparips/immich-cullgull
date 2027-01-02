// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { TagChange } from '../../../../shared/immich/models/tag-change'
import { ImportAfterChange } from '../../../groups/models/import-after-change'
import { TaggingProblem } from '../tagging-problem'

const ALBUM_NOT_READ =
  'The album could not be read again. Press "Refresh" to see what Immich holds.'
const changed = new TagChange(['a'], [])
const nothing = new TagChange([], [])

describe('TaggingProblem', () => {
  describe('describe', () => {
    const describeFailure = (status: number, reason: string | null, isAlbumRead = true) => {
      const failure = new ImmichError('Immich answered', status, reason)
      return TaggingProblem.describe(new ImportAfterChange(nothing, failure, isAlbumRead), [])
    }
    const describeRefused = (...names: string[]) =>
      TaggingProblem.describe(new ImportAfterChange(nothing, null, true), names)

    it('returns null when all went well', () => {
      expect(TaggingProblem.describe(new ImportAfterChange(changed, null, true), [])).toBeNull()
    })

    it('names the permission that Immich says is missing', () => {
      expect(describeFailure(403, 'Missing required permission: tag.create')).toBe(
        'The Immich key for posting lacks tag.create. Add it to the key in Immich, or tag the photos there.',
      )
    })

    it('names both permissions when Immich does not say which is missing', () => {
      expect(describeFailure(403, null)).toBe(
        'The Immich key for posting lacks tag.create or tag.asset. Add it to the key in Immich, or tag the photos there.',
      )
    })

    it('says that photos may have changed when Immich failed otherwise', () => {
      expect(describeFailure(500, null)).toBe(
        'Immich answered. Some photos may have changed all the same.',
      )
    })

    it('names the one photo refused', () => {
      expect(describeRefused('a.jpg')).toBe(
        'Immich refused 1 photo: a.jpg. They may belong to another user.',
      )
    })

    it('names both photos when two were refused', () => {
      expect(describeRefused('a.jpg', 'b.jpg')).toBe(
        'Immich refused 2 photos: a.jpg, b.jpg. They may belong to another user.',
      )
    })

    it('names three photos, and counts the others, when five were refused', () => {
      expect(describeRefused('a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', 'e.jpg')).toBe(
        'Immich refused 5 photos: a.jpg, b.jpg, c.jpg and 2 more. They may belong to another user.',
      )
    })

    it('says so when nothing changed', () => {
      expect(describeRefused()).toBe('Immich had nothing to change.')
    })

    it('says to press "Refresh" when photos changed and the album was not read', () => {
      expect(TaggingProblem.describe(new ImportAfterChange(changed, null, false), [])).toBe(
        ALBUM_NOT_READ,
      )
    })

    it('gives both sentences when Immich failed and the album was not read', () => {
      expect(describeFailure(500, null, false)).toBe(
        `Immich answered. Some photos may have changed all the same. ${ALBUM_NOT_READ}`,
      )
    })
  })
})
