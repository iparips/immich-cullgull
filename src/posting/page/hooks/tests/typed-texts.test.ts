import { describe, expect, it } from 'vitest'
import { aGroupView, aPhotoView, aPostsView } from '../../../testUtils/a-posts-view'
import { TypedTexts } from '../typed-texts'

describe('TypedTexts', () => {
  describe('layOver', () => {
    const photos = [aPhotoView({ assetId: 'a' }), aPhotoView({ assetId: 'b' })]
    const view = aPostsView({
      groups: [
        aGroupView({ postId: 1, caption: 'Saved', photos }),
        aGroupView({ postId: 2, caption: 'Saved', photos }),
      ],
    })
    const readTexts = (texts: TypedTexts) =>
      texts
        .layOver(view)
        .groups.map(({ caption, photos: shown }) => [
          caption,
          ...shown.map(({ altText }) => altText),
        ])

    it('replaces the caption of that post alone, even with nothing', () => {
      expect(readTexts(TypedTexts.buildEmpty().withCaption(2, 'Typed').withCaption(2, ''))).toEqual(
        [
          ['Saved', '', ''],
          ['', '', ''],
        ],
      )
    })

    it('replaces the alt text of that photo of that post alone', () => {
      const texts = TypedTexts.buildEmpty().withCaption(1, 'Typed').withAltText(1, 'b', 'A tram')

      expect(readTexts(texts)).toEqual([
        ['Typed', '', 'A tram'],
        ['Saved', '', ''],
      ])
    })

    it('leaves the view as it is when the post is no longer in it', () => {
      expect(TypedTexts.buildEmpty().withCaption(7, 'Typed').layOver(view)).toEqual(view)
    })
  })
})
