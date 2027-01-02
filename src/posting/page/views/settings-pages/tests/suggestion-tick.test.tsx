import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { MistralView } from '../../../../wire/models/mistral-view'
import { anAlbumView, renderPosts } from '../../group-pages/tests/render-posts'

describe('SuggestionTick', () => {
  const COST = "Sends each new group's photos and descriptions to Mistral, which charges."
  const renderSettings = async (mistral: MistralView) => {
    const fake = renderPosts(anAlbumView({ mistral }), '#/settings')
    await screen.findByRole('heading', { name: 'Settings' })
    return fake
  }
  const getTick = () =>
    screen.getByLabelText<HTMLInputElement>('Suggest text for new groups with Mistral')

  afterEach(cleanup)

  it('saves that the tick was taken off', async () => {
    const fake = await renderSettings({ hasKey: true, isOn: true })
    fake.saveSuggests.mockResolvedValue(anAlbumView({ mistral: { hasKey: true, isOn: false } }))
    expect(screen.getByText(COST)).toBeDefined()

    fireEvent.click(getTick())

    expect([getTick().checked, getTick().disabled]).toEqual([false, true])
    await waitFor(() => expect(getTick().disabled).toBe(false))
    expect(getTick().checked).toBe(false)
    expect(fake.saveSuggests).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('puts the tick back, and says why, when it was not saved', async () => {
    const fake = await renderSettings({ hasKey: true, isOn: true })
    fake.saveSuggests.mockRejectedValue(new Error('Something went wrong.'))

    fireEvent.click(getTick())

    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong.')
    expect(getTick().checked).toBe(true)
  })

  it('is off without a key, and says what to add', async () => {
    await renderSettings({ hasKey: false, isOn: true })

    expect([getTick().checked, getTick().disabled]).toEqual([false, true])
    expect(screen.getByText('Add MISTRAL_API_KEY to .env to use this.')).toBeDefined()
    expect(screen.queryByText(COST)).toBeNull()
  })
})
