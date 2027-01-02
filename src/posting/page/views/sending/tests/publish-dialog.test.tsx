import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { anAccountView, aServerLimits } from '../../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aPhotoView } from '../../../../testUtils/a-posts-view'
import type { PostsView } from '../../../../wire/models/posts-view'
import { renderPosts } from '../../group-pages/tests/render-posts'
import { aDeliveryView, aViewOf, getButton, press, renderGroup } from './render-group'

const published = [
  { publishedAt: '2026-03-12T10:00:00.000Z', link: 'https://pixelfed.example/p/ada/1' },
]
const aPhoto = (id: string, earlierPosts: typeof published = []) =>
  aPhotoView({ assetId: id, altText: `alt ${id}`, preparedKey: `key-${id}`, earlierPosts })

describe('PublishDialog', () => {
  const openDialog = async (photos = [aPhoto('a'), aPhoto('b')], maxPhotos = 4) => {
    const fake = await renderGroup({ photos }, anAccountView(), aServerLimits({ maxPhotos }))
    press('Publish now')
    return fake
  }
  const getDialog = () => within(screen.getByRole('dialog'))
  const readLines = () =>
    [...screen.getByRole('dialog').querySelectorAll('p')].map(({ textContent }) => textContent)
  const confirm = () => fireEvent.click(getDialog().getByRole('button', { name: 'Publish now' }))

  afterEach(cleanup)

  it('names the group, the account and the photos, with "Cancel" focused', async () => {
    const fake = await openDialog()

    expect(
      getDialog().getByRole('heading', { name: 'Publish Trams to @ada on pixelfed.example now?' }),
    ).toBeDefined()
    expect(readLines()).toEqual(['2 photos, public'])
    expect(document.activeElement?.textContent).toBe('Cancel')
    expect(fake.publish).not.toHaveBeenCalled()
  })

  it.each([
    [
      'one of each',
      [aPhoto('a', published), aPhoto('b'), aPhoto('c', published)],
      [
        '2 photos, public',
        '1 of them was already published',
        '1 more will not be sent: the server takes 2 photos. It cannot be added later.',
      ],
    ],
    [
      'several',
      [aPhoto('a', published), aPhoto('b', published), aPhoto('c'), aPhoto('d')],
      [
        '2 photos, public',
        '2 of them were already published',
        '2 more will not be sent: the server takes 2 photos. They cannot be added later.',
      ],
    ],
  ])('counts those published before and those left out: %s', async (_, photos, lines) => {
    await openDialog(photos, 2)

    expect(readLines()).toEqual(lines)
  })

  it('sends nothing from "Cancel"', async () => {
    const fake = await openDialog()

    press('Cancel')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(fake.publish).not.toHaveBeenCalled()
  })

  it('shows the progress once the server has started', async () => {
    const fake = await openDialog()
    const progress = { sentPhotos: 0, totalPhotos: 2, isCreating: false }
    const delivery = aDeliveryView({ state: 'publishing', progress })
    fake.publish.mockResolvedValue(aViewOf({ photos: [aPhoto('a')], delivery }))

    confirm()

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(getButton('Starting').disabled).toBe(true)
    await screen.findByText('Sending photo 1 of 2')
  })

  it('sends the text on the screen, and the photos that go', async () => {
    const photos = [aPhoto('a'), aPhoto('b'), aPhoto('c')]
    const fake = await renderGroup({ photos }, anAccountView(), aServerLimits({ maxPhotos: 2 }))
    fireEvent.change(screen.getByLabelText('Caption'), { target: { value: 'Just typed' } })
    press('Publish now')

    confirm()

    await screen.findByRole('button', { name: 'Publish now' })
    expect(fake.publish).toHaveBeenCalledExactlyOnceWith(12, {
      username: 'ada',
      server: 'pixelfed.example',
      caption: 'Just typed',
      photos: [
        { assetId: 'a', altText: 'alt a', preparedKey: 'key-a' },
        { assetId: 'b', altText: 'alt b', preparedKey: 'key-b' },
      ],
    })
  })

  it('sends the text as it was when asked, though a suggestion came since', async () => {
    const { promise, resolve } = Promise.withResolvers<PostsView>()
    const fake = aPostsApi({ account: anAccountView() }, aViewOf({ caption: 'Seen' }))
    fake.openGroup.mockReturnValue(promise)
    renderPosts(aViewOf({}), '#/groups/12', fake)
    await screen.findByText('ada on pixelfed.example')
    press('Publish now')
    await act(async () => {
      resolve(aViewOf({ caption: 'Suggested' }))
      await promise
    })

    confirm()

    await screen.findByDisplayValue('Suggested')
    expect(fake.publish).toHaveBeenCalledWith(12, expect.objectContaining({ caption: 'Seen' }))
  })

  it("shows the server's reason when it refuses, until the button is pressed again", async () => {
    const fake = await openDialog()
    fake.publish.mockRejectedValueOnce(new Error('This group changed just now.'))
    confirm()
    expect((await screen.findByRole('alert')).textContent).toBe('This group changed just now.')

    press('Publish now')
    confirm()

    await waitFor(() => expect(fake.publish).toHaveBeenCalledTimes(2))
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
