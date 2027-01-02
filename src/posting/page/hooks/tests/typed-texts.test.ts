import { describe, expect, it } from 'vitest'
import { aGroupView, aPhotoView, aPostsView } from '../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../testUtils/a-suggestion'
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

    it('takes the mark off a text that differs, which is no longer awaited', () => {
      const suggestion = aSuggestionView({ isCaptionSuggested: true, awaitedKeys: ['a'] })
      const suggested = [aPhotoView({ assetId: 'a', isSuggested: true })]
      const group = aGroupView({ postId: 1, photos: suggested, suggestion })
      const texts = TypedTexts.buildEmpty().withCaption(1, 'Typed').withAltText(1, 'a', 'A tram')

      const [shown] = texts.layOver(aPostsView({ groups: [group] })).groups

      expect(shown.suggestion).toMatchObject({ isCaptionSuggested: false, awaitedKeys: [] })
      expect(shown.photos[0].isSuggested).toBe(false)
    })

    it("changes nothing for a text equal to the view's", () => {
      const suggestion = aSuggestionView({ isCaptionSuggested: true })
      const suggested = aPostsView({ groups: [aGroupView({ postId: 1, suggestion })] })

      const texts = TypedTexts.buildEmpty().withCaption(1, 'Trams at night')

      expect(texts.layOver(suggested)).toEqual(suggested)
    })
  })

  describe('forget', () => {
    it('drops a text that equals the one saved, and keeps one typed since', () => {
      const texts = TypedTexts.buildEmpty().withCaption(1, 'Typed on').withAltText(1, 'a', 'Saved')

      const left = texts.forget(1, null, 'Typed').forget(1, 'a', 'Saved')

      expect(left.listUnsaved(1)).toEqual([{ key: null, text: 'Typed on' }])
    })
  })

  describe('listUnsaved', () => {
    it("gives the caption and the alt texts of that post, and no other post's", () => {
      const texts = TypedTexts.buildEmpty()
        .withCaption(1, 'Typed')
        .withAltText(1, 'a', 'A tram')
        .withCaption(2, 'Other')

      expect(texts.listUnsaved(1)).toEqual([
        { key: null, text: 'Typed' },
        { key: 'a', text: 'A tram' },
      ])
    })
  })
})
