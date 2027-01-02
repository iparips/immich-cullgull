import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aPostsApi } from '../../../testUtils/a-posts-api'
import { aGroupView, aPhotoView, aPostsView } from '../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../testUtils/a-suggestion'
import type { GroupView } from '../../../wire/models/posts-view'
import { usePosts } from '../use-posts'

describe('usePosts, as it keeps what is typed', () => {
  const suggestion = aSuggestionView({ isCaptionSuggested: true })
  const aViewOf = (fields: Partial<GroupView>) => aPostsView({ groups: [aGroupView(fields)] })
  const renderTexts = async (fields: Partial<GroupView> = {}) => {
    const fake = aPostsApi({}, aViewOf({ caption: '', ...fields }))
    const { result } = renderHook(() => usePosts(fake.api))
    await waitFor(() => expect(result.current.view).not.toBeNull())
    const readCaption = () => result.current.view?.groups[0].caption
    const showCaption = (caption: string) =>
      act(() => result.current.showView(aViewOf({ caption, suggestion })))
    const typeCaption = (caption: string) => act(() => result.current.typeCaption(12, caption))
    return { fake, result, readCaption, showCaption, typeCaption }
  }

  describe('saveText', () => {
    it('shows the text as saved, and a suggestion that comes later in its place', async () => {
      const { fake, result, readCaption, showCaption, typeCaption } = await renderTexts()
      typeCaption('Typed')

      await act(() => result.current.saveText(12, null, 'Typed'))

      expect(fake.saveCaption).toHaveBeenCalledWith(12, 'Typed')
      expect(readCaption()).toBe('Typed')
      showCaption('Suggested')
      expect(readCaption()).toBe('Suggested')
    })

    it('saves the alt text of a photo', async () => {
      const photos = [aPhotoView({ assetId: 'a' })]
      const { fake, result } = await renderTexts({ photos })

      await act(() => result.current.saveText(12, 'a', 'A tram'))

      expect(fake.saveAltText).toHaveBeenCalledWith(12, 'a', 'A tram')
      expect(result.current.view?.groups[0].photos[0].altText).toBe('A tram')
    })

    it('keeps what was typed on while the save ran', async () => {
      const { result, readCaption, typeCaption } = await renderTexts()
      typeCaption('Typed on')

      await act(() => result.current.saveText(12, null, 'Typed'))

      expect(readCaption()).toBe('Typed on')
    })

    it('shows the suggestion for a text typed, deleted and saved meanwhile', async () => {
      const { result, readCaption, showCaption, typeCaption } = await renderTexts()
      typeCaption('T')
      typeCaption('')

      await act(() => result.current.saveText(12, null, ''))
      showCaption('Suggested')

      expect(readCaption()).toBe('Suggested')
    })

    it('throws, and keeps the typed text, when it was not saved', async () => {
      const { fake, result, readCaption, showCaption, typeCaption } = await renderTexts()
      fake.saveCaption.mockRejectedValue(new Error('No'))
      typeCaption('Typed')

      await expect(result.current.saveText(12, null, 'Typed')).rejects.toThrow('No')

      showCaption('Suggested')
      expect(readCaption()).toBe('Typed')
    })
  })

  describe('suggest', () => {
    it('sends what is not saved alone, and then shows the answer', async () => {
      const { fake, result, readCaption, typeCaption } = await renderTexts({ caption: 'Saved' })
      fake.suggest.mockResolvedValue(aViewOf({ caption: 'Answered', suggestion }))
      act(() => result.current.typeAltText(13, 'b', 'Of another group'))
      typeCaption('Typed')

      await act(() => result.current.suggest(12, true))

      const unsaved = [{ key: null, text: 'Typed' }]
      expect(fake.suggest).toHaveBeenCalledWith(12, { isAgain: true, unsaved })
      expect(readCaption()).toBe('Answered')
    })

    it('throws, and keeps the typed text, when the server refuses', async () => {
      const { fake, result, readCaption, typeCaption } = await renderTexts()
      fake.suggest.mockRejectedValue(new Error('No'))
      typeCaption('Typed')

      await expect(result.current.suggest(12, false)).rejects.toThrow('No')

      expect(readCaption()).toBe('Typed')
    })
  })

  it('shows the answer of undoSuggestion', async () => {
    const { fake, result, readCaption } = await renderTexts()
    fake.undoSuggestion.mockResolvedValue(aViewOf({ caption: 'Before' }))

    await act(() => result.current.undoSuggestion(12))

    expect(fake.undoSuggestion).toHaveBeenCalledWith(12)
    expect(readCaption()).toBe('Before')
  })

  it('shows the answer of openGroup', async () => {
    const { fake, result, readCaption } = await renderTexts()
    fake.openGroup.mockResolvedValue(aViewOf({ caption: 'Opened' }))

    await act(() => Promise.resolve(result.current.openGroup(12)))

    expect(fake.openGroup).toHaveBeenCalledWith(12)
    expect(readCaption()).toBe('Opened')
  })

  it('shows no failure of openGroup', async () => {
    const { fake, result } = await renderTexts()
    fake.openGroup.mockRejectedValue(new Error('No'))

    await act(() => Promise.resolve(result.current.openGroup(12)))

    expect(result.current.failure).toBeNull()
  })
})
