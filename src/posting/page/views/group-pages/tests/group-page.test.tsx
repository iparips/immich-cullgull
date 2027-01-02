import { act, cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aServerLimits } from '../../../../testUtils/a-pixelfed-account'
import { aGroupView, aPhotoView } from '../../../../testUtils/a-posts-view'
import { anAlbumView, renderPosts } from './render-posts'
import type { GroupView } from '../../../../wire/models/posts-view'

const photos = ['a', 'b', 'c'].map((id) =>
  aPhotoView({ assetId: id, fileName: `${id}.jpg`, preparedKey: `key-${id}` }),
)

describe('GroupPage', () => {
  const limits = aServerLimits({ maxCharacters: 1000, maxAltCharacters: 5, maxPhotos: 3 })
  const renderGroup = async (fields: Partial<GroupView> = {}, groupLimits = limits) => {
    const group = aGroupView({ postId: 12, name: '2026-12/trams', photos, ...fields })
    const fake = renderPosts(anAlbumView({ limits: groupLimits, groups: [group] }), '#/groups/12')
    await screen.findByRole('heading', { name: '2026-12/trams' })
    return fake
  }
  const type = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  const readProblems = () =>
    within(screen.getByRole('list', { name: 'Problems' }))
      .getAllByRole('listitem')
      .map(({ textContent }) => textContent)

  afterEach(cleanup)

  it("shows the group's count, and its photos in order as they will be sent", async () => {
    await renderGroup({ videoCount: 1 })

    expect(screen.getByText('3 photos, 1 video left out')).toBeDefined()
    expect(screen.getAllByRole('img').map((image) => image.getAttribute('src'))).toEqual([
      '/api/photos/key-a?position=1',
      '/api/photos/key-b?position=2',
      '/api/photos/key-c?position=3',
    ])
    expect(screen.queryByRole('list', { name: 'Problems' })).toBeNull()
  })

  it('is headed by the title, with the tag below, when the group has one', async () => {
    const group = aGroupView({ postId: 12, title: 'Trams', name: '2026-12/trams' })
    renderPosts(anAlbumView({ limits, groups: [group] }), '#/groups/12')

    await screen.findByRole('heading', { name: 'Trams' })
    expect(screen.getByText('2026-12/trams, 1 photo')).toBeDefined()
  })

  it('counts the caption as it is typed, and shows each problem as it appears', async () => {
    const fake = await renderGroup({ caption: '' })
    expect(screen.getByText('0 of 1,000 characters')).toBeDefined()
    expect(readProblems()).toEqual(['Write a caption.'])

    type('Caption', 'a'.repeat(1001))

    expect(screen.getByText('1,001 of 1,000 characters').dataset.warns).toBe('true')
    expect(readProblems()).toEqual(["The caption is 1 character over the server's limit."])
    fireEvent.blur(screen.getByLabelText('Caption'))
    await screen.findByText('Saved')
    expect(fake.saveCaption).toHaveBeenCalledWith(12, 'a'.repeat(1001))
  })

  it('warns of what Pixelfed would strip when a < has no space after it', async () => {
    const warning =
      'Pixelfed removes anything that looks like an HTML tag, from a < with no space after it.'
    await renderGroup({ caption: 'a < b' })
    expect(screen.queryByText(warning)).toBeNull()

    type('Caption', 'a <b')

    expect(screen.getByText(warning)).toBeDefined()
  })

  it('counts the alt text as it is typed, and saves it for that photo', async () => {
    const fake = await renderGroup()

    type('Alt text of photo 2', 'A tram')

    expect(screen.getByText('6 of 5')).toBeDefined()
    expect(readProblems()).toEqual([
      "The alt text of b.jpg is 1 character over the server's limit.",
    ])
    fireEvent.blur(screen.getByLabelText('Alt text of photo 2'))
    await screen.findByText('Saved')
    expect(fake.saveAltText).toHaveBeenCalledWith(12, 'b', 'A tram')
  })

  it('saves to the group shown when the address leads from one group to another', async () => {
    const groups = [12, 13].map((postId) => aGroupView({ postId, name: `group ${postId}`, photos }))
    const fake = renderPosts(anAlbumView({ limits, groups }), '#/groups/12')
    await screen.findByRole('heading', { name: 'group 12' })

    act(() => {
      window.history.replaceState(null, '', '/#/groups/13')
      window.dispatchEvent(new Event('hashchange'))
    })
    type('Caption', 'Trams')
    fireEvent.blur(screen.getByLabelText('Caption'))

    await screen.findByText('Saved')
    expect(fake.saveCaption.mock.calls).toEqual([[13, 'Trams']])
  })

  it('says why a text was not saved', async () => {
    const fake = await renderGroup()
    fake.saveCaption.mockRejectedValue(new Error('Something went wrong.'))

    type('Caption', 'Trams')
    fireEvent.blur(screen.getByLabelText('Caption'))

    await screen.findByText('Not saved. Something went wrong.')
  })

  it.each([
    [2, 'Will not be sent: the server takes 2 photos.', 1],
    [1, 'Will not be sent: the server takes 1 photo.', 2],
  ])('marks the photos past the first %i the server takes', async (maxPhotos, line, count) => {
    await renderGroup({}, aServerLimits({ maxPhotos }))

    expect(screen.getAllByText(line)).toHaveLength(count)
  })

  it('shows why in the place of a picture that does not load', async () => {
    const fake = await renderGroup()
    fake.readPhotoFailure.mockResolvedValue('Immich has no preview of a.jpg yet.')

    fireEvent.error(screen.getByRole('img', { name: 'a.jpg' }))

    await screen.findByText('Immich has no preview of a.jpg yet.')
    expect(screen.queryByRole('img', { name: 'a.jpg' })).toBeNull()
  })

  it('cannot be refreshed again while Immich is read', async () => {
    const fake = await renderGroup()
    fake.refresh.mockReturnValue(new Promise(() => {}))

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))

    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Refreshing' })
    expect(button.disabled).toBe(true)
  })

  it('leads to all groups when a refresh no longer finds the group', async () => {
    const fake = await renderGroup()
    fake.refresh.mockResolvedValue(anAlbumView())

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))

    await screen.findByText('This group is no longer in the album.')
    expect(screen.getByRole('link', { name: 'All groups' }).getAttribute('href')).toBe('#/groups')
    expect(screen.queryByRole('heading', { name: '2026-12/trams' })).toBeNull()
  })
})
