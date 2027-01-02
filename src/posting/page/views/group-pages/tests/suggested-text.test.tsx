import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aGroupView, aPhotoView } from '../../../../testUtils/a-posts-view'
import { aSuggestionView } from '../../../../testUtils/a-suggestion'
import type { GroupView, PostsView } from '../../../../wire/models/posts-view'
import { aDeliveryView } from '../../sending/tests/render-group'
import { anAlbumView, renderPosts } from './render-posts'

describe('the suggested text of a group', () => {
  const photos = ['a', 'b'].map((assetId) => aPhotoView({ assetId }))
  const renderGroup = async (fields: Partial<GroupView>, view: Partial<PostsView> = {}) => {
    const groups = [aGroupView({ postId: 12, photos, ...fields })]
    const fake = renderPosts(anAlbumView({ groups, ...view }), '#/groups/12')
    await screen.findByRole('heading', { name: '2026-12/trams' })
    return fake
  }
  const getButton = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
  const readMark = (label: string) => screen.getByLabelText(label).dataset.suggested

  afterEach(cleanup)

  it('can be asked for when nothing is written yet', async () => {
    const fake = await renderGroup({ suggestion: null })

    fireEvent.click(getButton('Suggest with Mistral'))

    expect(fake.suggest).toHaveBeenCalledWith(12, { isAgain: false, unsaved: [] })
    expect(screen.queryByRole('button', { name: 'Undo suggestion' })).toBeNull()
    expect(screen.queryByText('Suggested by Mistral. Not reviewed yet.')).toBeNull()
  })

  it('can be asked for anew, and undone, once it is written', async () => {
    const fake = await renderGroup({ suggestion: aSuggestionView({ canUndo: true }) })
    expect(getButton('Suggest another').disabled).toBe(false)

    fireEvent.click(getButton('Undo suggestion'))

    expect(fake.undoSuggestion).toHaveBeenCalledWith(12)
  })

  it('has no mark beside Caption once it is reviewed', async () => {
    await renderGroup({ suggestion: aSuggestionView({ isToReview: false }) })

    expect(screen.queryByText('Suggested by Mistral. Not reviewed yet.')).toBeNull()
  })

  it.each([
    [[null, 'a'], 'Mistral is writing. 2 texts to go.'],
    [[], 'Mistral is writing.'],
  ])('with %j awaited while it is written, says "%s"', async (awaitedKeys, line) => {
    const suggestion = aSuggestionView({ state: 'writing', awaitedKeys, canUndo: true })

    await renderGroup({ suggestion })

    expect(screen.getByText(line).dataset.warns).toBe('false')
    expect(getButton('Suggest another').disabled).toBe(true)
    expect(screen.queryByRole('button', { name: 'Undo suggestion' })).toBeNull()
  })

  it('says why it failed, and asks for the rest from "Try again"', async () => {
    const failure = 'Mistral did not answer. Try again, or type it.'
    const suggestion = aSuggestionView({ state: 'failed', failure, awaitedKeys: [null] })
    const fake = await renderGroup({ suggestion })
    expect(screen.getByText(failure).dataset.warns).toBe('true')

    fireEvent.click(getButton('Try again'))

    expect(fake.suggest).toHaveBeenCalledWith(12, { isAgain: true, unsaved: [] })
  })

  it('cannot be asked for without a key, and says what to add', async () => {
    await renderGroup({}, { mistral: { hasKey: false, isOn: false } })

    expect(getButton('Suggest with Mistral').disabled).toBe(true)
    expect(screen.getByText('Add MISTRAL_API_KEY to .env to use this.')).toBeDefined()
  })

  it.each<[string, Partial<GroupView>]>([
    ['locked', { delivery: aDeliveryView({ state: 'unknown' }) }],
    ['empty', { photos: [] }],
  ])('cannot be asked for when the group is %s', async (_, fields) => {
    await renderGroup(fields)

    expect(getButton('Suggest with Mistral').disabled).toBe(true)
  })

  it('cannot be asked for while the photos are reordered', async () => {
    await renderGroup({})

    fireEvent.click(getButton('Reorder'))

    expect(getButton('Suggest with Mistral').disabled).toBe(true)
  })

  it('shows why the server refused', async () => {
    const fake = await renderGroup({})
    fake.suggest.mockRejectedValue(new Error('This group is being published.'))

    fireEvent.click(getButton('Suggest with Mistral'))

    expect((await screen.findByRole('alert')).textContent).toBe('This group is being published.')
  })

  it("marks each box with Mistral's text, until the user types in it", async () => {
    const suggested = [aPhotoView({ assetId: 'a', isSuggested: true }), photos[1]]
    const suggestion = aSuggestionView({ isCaptionSuggested: true })
    await renderGroup({ photos: suggested, suggestion })
    const labels = ['Caption', 'Alt text of photo 1', 'Alt text of photo 2']
    expect(labels.map(readMark)).toEqual(['true', 'true', 'false'])
    expect(screen.getAllByText('Suggested by Mistral')).toHaveLength(2)

    fireEvent.change(screen.getByLabelText('Caption'), { target: { value: 'Mine' } })

    expect(labels.map(readMark)).toEqual(['false', 'true', 'false'])
  })

  it('says beside Caption and in the heading that it is to review', async () => {
    await renderGroup({ suggestion: aSuggestionView({ isToReview: true }) })

    expect(screen.getByText('Suggested by Mistral. Not reviewed yet.')).toBeDefined()
    expect(screen.getByText('2 photos, 1 of 1 group to review')).toBeDefined()
  })
})
