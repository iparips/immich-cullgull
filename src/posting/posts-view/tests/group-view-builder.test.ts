// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { TagPattern } from '../../rules'
import { anAttempt, anUpload } from '../../testUtils/a-delivery'
import { aServerLimits } from '../../testUtils/a-pixelfed-account'
import { aPost, aPostPhoto } from '../../testUtils/a-post'
import { GroupViewBuilder } from '../group-view-builder'
import type { PublishedPost } from '../models/published-post'

const aPublishedPost = (publishedAt: string, ...sentIds: readonly string[]): PublishedPost => ({
  post: aPost({ id: 1 }),
  attempt: anAttempt({ uploads: sentIds.map((assetId) => anUpload({ assetId })) }),
  link: `link of ${publishedAt}`,
  publishedAt,
  unpostedCount: 0,
})

describe('GroupViewBuilder', () => {
  describe('build', () => {
    const newer = aPublishedPost('2027-01-02', 'a')
    const older = aPublishedPost('2027-01-01', 'a', 'b')
    const builder = new GroupViewBuilder(
      new TagPattern(),
      aServerLimits(),
      [newer, older],
      new Map(),
    )

    it('gives a photo each post that held it, the newest first', () => {
      const post = aPost({ photos: [aPostPhoto('a'), aPostPhoto('c')] })

      const { photos } = builder.build({ post, delivery: null })

      expect(photos.map(({ earlierPosts }) => earlierPosts)).toEqual([
        [
          { publishedAt: '2027-01-02', link: 'link of 2027-01-02' },
          { publishedAt: '2027-01-01', link: 'link of 2027-01-01' },
        ],
        [],
      ])
    })

    it('has no delivery when the post was never sent', () => {
      expect(builder.build({ post: aPost(), delivery: null }).delivery).toBeNull()
    })
  })
})
