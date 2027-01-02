import { describe, expect, it } from 'vitest'
import { aGroupView, aPhotoView, aPostsView } from '../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../testUtils/a-suggestion'
import type { GroupView } from '../../../wire/models/posts-view'
import { SavedTextWriter } from '../saved-text-writer'

describe('SavedTextWriter.write', () => {
  const photos = ['a', 'b'].map((assetId) => aPhotoView({ assetId, isSuggested: true }))
  const aViewOf = (fields: Partial<GroupView>) =>
    aPostsView({ groups: [aGroupView({ postId: 1, photos, ...fields }), aGroupView()] })

  it('puts another caption in the view, without its mark and no longer awaited', () => {
    const suggestion = aSuggestionView({ isCaptionSuggested: true, awaitedKeys: [null, 'a'] })
    const before = aViewOf({ suggestion })

    const view = SavedTextWriter.write(before, 1, null, 'Typed')

    const [group, otherGroup] = before.groups
    const left = { ...suggestion, isCaptionSuggested: false, awaitedKeys: ['a'], awaitedCount: 1 }
    const changed = { ...group, caption: 'Typed', suggestion: left }
    expect(view).toEqual({ ...before, groups: [changed, otherGroup] })
  })

  it('puts another alt text on that photo alone, without its mark and no longer awaited', () => {
    const suggestion = aSuggestionView({ isCaptionSuggested: true, awaitedKeys: [null, 'a'] })
    const before = aViewOf({ suggestion })

    const view = SavedTextWriter.write(before, 1, 'a', 'A tram')

    const [group, otherGroup] = before.groups
    const photo = { ...photos[0], altText: 'A tram', isSuggested: false }
    const left = { ...suggestion, awaitedKeys: [null], awaitedCount: 1 }
    const changed = { ...group, photos: [photo, photos[1]], suggestion: left }
    expect(view).toEqual({ ...before, groups: [changed, otherGroup] })
  })

  it.each([
    [['a'], 'idle', null],
    [['a', 'b'], 'failed', 'No answer.'],
  ] as const)('with %j awaited of a failed group, leaves it %s', (awaitedKeys, state, failure) => {
    const suggestion = aSuggestionView({ state: 'failed', failure: 'No answer.', awaitedKeys })

    const view = SavedTextWriter.write(aViewOf({ suggestion }), 1, 'a', 'A tram')

    expect(view.groups[0].suggestion).toMatchObject({ state, failure })
  })

  it("changes nothing for a text equal to the view's", () => {
    const view = aViewOf({ suggestion: aSuggestionView({ isCaptionSuggested: true }) })

    expect(SavedTextWriter.write(view, 1, null, 'Trams at night')).toEqual(view)
  })

  it('changes nothing for a photo that is gone', () => {
    const view = aViewOf({ suggestion: aSuggestionView({ awaitedKeys: ['c'] }) })

    expect(SavedTextWriter.write(view, 1, 'c', 'A tram')).toEqual(view)
  })
})
