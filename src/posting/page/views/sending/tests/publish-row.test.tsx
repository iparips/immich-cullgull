import { cleanup, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { anAccountView } from '../../../../testUtils/a-pixelfed-account'
import { aPhotoView } from '../../../../testUtils/a-posts-view'
import type { AccountState } from '../../../../wire/models/connection-view'
import { aDeliveryView, aViewOf, getButton, press, renderGroup } from './render-group'

const photos = ['a', 'b'].map((id) => aPhotoView({ assetId: id, preparedKey: `key-${id}` }))

describe('PublishRow', () => {
  const isReadOnly = (label: string) => screen.getByLabelText<HTMLTextAreaElement>(label).readOnly

  afterEach(cleanup)

  it.each<[AccountState, boolean]>([
    ['connected', false],
    ['expiring', false],
    ['expired', true],
    ['unreadable', true],
  ])('with access that is %s, has "Publish now" disabled: %s', async (state, isDisabled) => {
    await renderGroup({}, anAccountView({ state }))

    expect(getButton('Publish now').disabled).toBe(isDisabled)
  })

  it('has "Publish now" disabled while a problem is listed', async () => {
    await renderGroup({ caption: '' })

    expect(getButton('Publish now').disabled).toBe(true)
  })

  it('has "Publish now" disabled, and says why, while the photos are reordered', async () => {
    await renderGroup({ photos })
    expect(screen.queryByText('Save the order first.')).toBeNull()

    press('Reorder')

    expect(getButton('Publish now').disabled).toBe(true)
    expect(screen.getByText('Save the order first.')).toBeDefined()
  })

  describe('when the group is being published', () => {
    const progress = { sentPhotos: 1, totalPhotos: 2, isCreating: false }
    const delivery = aDeliveryView({ state: 'publishing', progress })

    it('shows the progress, and lets nothing of the group be changed', async () => {
      await renderGroup({ photos, delivery })

      expect(screen.getByText('Sending photo 2 of 2')).toBeDefined()
      const names = ['Publish now', 'Refresh', 'Reorder', 'Take out of the group U']
      expect(names.map((name) => getButton(name).disabled)).toEqual([true, true, true, true])
      expect(['Caption', 'Alt text of photo 1'].map(isReadOnly)).toEqual([true, true])
    })

    it('has no photo to select', async () => {
      await renderGroup({ photos, delivery })

      expect(screen.queryByRole('button', { name: /^Select photo/ })).toBeNull()
    })
  })

  it('forgets what was selected once the group is being published', async () => {
    const fake = await renderGroup({ photos })
    fake.refresh.mockResolvedValue(aViewOf({ photos, delivery: aDeliveryView() }))
    press('Select photo 1')
    expect(screen.getByText(/1 selected/)).toBeDefined()

    press('Refresh')

    await screen.findByRole('button', { name: 'Check again' })
    expect(screen.queryByText(/1 selected/)).toBeNull()
  })

  it('shows why the group failed, with its boxes and "Publish now" as before', async () => {
    const reason = 'pixelfed.example said: Daily upload limit reached.'
    await renderGroup({ photos, delivery: aDeliveryView({ state: 'failed', reason }) })

    expect(screen.getByText(`Not published. ${reason}`).dataset.warns).toBe('true')
    expect(getButton('Publish now').disabled).toBe(false)
    expect(isReadOnly('Caption')).toBe(false)
  })

  describe('when nobody knows whether the post was made', () => {
    const delivery = aDeliveryView({
      reason: 'Pixelfed may still be making it.',
      checkAfter: '2027-01-01T13:15:00.000Z',
    })

    it('says so, and when to look again, in place of "Publish now" and any problem', async () => {
      await renderGroup({ caption: '', delivery })

      const text = screen.getByText(/^Cullgull does not know/)
      expect(text.textContent).toBe(
        'Cullgull does not know whether Pixelfed made this post.\nPixelfed may still be making it. Check again after Fri 1 January 2027, 14:15 Europe/Paris (UTC+1).',
      )
      expect(screen.queryByRole('button', { name: 'Publish now' })).toBeNull()
      expect(screen.queryByRole('list', { name: 'Problems' })).toBeNull()
    })

    it('asks the server from "Check again", and shows what it answers', async () => {
      const fake = await renderGroup({ delivery })
      const failed = aDeliveryView({ state: 'failed', reason: 'Pixelfed does not have this post.' })
      fake.checkAgain.mockResolvedValue(aViewOf({ delivery: failed }))

      press('Check again')
      expect(getButton('Checking').disabled).toBe(true)

      await screen.findByText('Not published. Pixelfed does not have this post.')
      expect(fake.checkAgain).toHaveBeenCalledExactlyOnceWith(12)
      expect(getButton('Publish now').disabled).toBe(false)
    })

    it('says why the server refused to look', async () => {
      const fake = await renderGroup({ delivery })
      fake.checkAgain.mockRejectedValue(new Error('This post is settled already.'))

      press('Check again')

      const alert = await screen.findByRole('alert')
      expect(alert.textContent).toBe('This post is settled already.')
      expect(getButton('Check again').disabled).toBe(false)
    })
  })

  it('links from a photo that went out twice to both posts, each with its day', async () => {
    const earlierPosts = [
      { publishedAt: '2026-05-02T10:00:00.000Z', link: 'https://pixelfed.example/p/ada/2' },
      { publishedAt: '2026-03-12T10:00:00.000Z', link: 'https://pixelfed.example/p/ada/1' },
    ]
    await renderGroup({ photos: [aPhotoView({ earlierPosts })] })

    const links = screen.getAllByRole('link', { name: /Europe\/Paris$/ })

    expect(screen.getByText('Already published on')).toBeDefined()
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['2 May 2026 Europe/Paris', 'https://pixelfed.example/p/ada/2'],
      ['12 March 2026 Europe/Paris', 'https://pixelfed.example/p/ada/1'],
    ])
    expect(links[0].getAttribute('target')).toBe('_blank')
  })
})
