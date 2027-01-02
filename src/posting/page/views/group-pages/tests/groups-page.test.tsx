import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView, aPhotoView, aQueueView } from '../../../../testUtils/a-posts-view'
import { anAlbumView, renderPosts } from './render-posts'
import type { DeliveryView } from '../../../../wire/models/delivery-view'
import type { GroupView } from '../../../../wire/models/posts-view'

const anAlbum = (id: string, name: string) => ({ id, name, photoCount: 1, createdAt: '2026-05-01' })
const tagged = (assetId: string) => aPhotoView({ assetId, otherTags: ['cullgull/2026-12/boats'] })
const settled = { reason: null, fault: null, checkAfter: null, progress: null }
const aProgress = (sentPhotos: number, isCreating: boolean): DeliveryView => ({
  ...settled,
  state: 'publishing',
  progress: { sentPhotos, totalPhotos: 4, isCreating },
})

describe('GroupsPage', () => {
  const findRefresh = () => screen.findByRole<HTMLButtonElement>('button', { name: 'Refresh' })
  const findAlbumBox = () => screen.findByLabelText<HTMLSelectElement>('Album')

  afterEach(cleanup)

  it('asks for an album, and disables "Refresh", when none is chosen', async () => {
    renderPosts(anAlbumView({ album: null, readAt: null }), '#/groups')

    await screen.findByText(
      'Choose the album to post from. Photos outside it are never shown here.',
    )

    expect((await findRefresh()).disabled).toBe(true)
    expect((await findAlbumBox()).selectedOptions[0].textContent).toBe('Choose an album')
    expect(screen.queryByText(/No group in this album/)).toBeNull()
  })

  describe('when an album is picked', () => {
    const pickPorto = async () => {
      const view = anAlbumView({ album: null, readAt: null })
      const fake = aPostsApi({}, view)
      fake.listAlbums.mockResolvedValue([anAlbum('album-1', 'Lisbon'), anAlbum('album-2', 'Porto')])
      const { promise, resolve, reject } = Promise.withResolvers<typeof view>()
      fake.chooseAlbum.mockReturnValue(promise)
      renderPosts(view, '#/groups', fake)
      await screen.findByRole('option', { name: 'Porto' })
      fireEvent.change(await findAlbumBox(), { target: { value: 'album-2' } })
      return { fake, resolve, reject }
    }

    it('keeps its name in the box while Immich is read', async () => {
      await pickPorto()

      expect((await findAlbumBox()).selectedOptions[0].textContent).toBe('Porto')
      expect(screen.getByRole('button', { name: 'Refreshing' })).toBeDefined()
    })

    it('can be neither changed nor refreshed while Immich is read', async () => {
      await pickPorto()

      const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Refreshing' })
      expect([(await findAlbumBox()).disabled, button.disabled]).toEqual([true, true])
    })

    it('says why, and shows the album before, when it cannot be read', async () => {
      const { reject } = await pickPorto()

      reject(new Error('Could not reach Immich.'))

      expect((await screen.findByRole('alert')).textContent).toBe('Could not reach Immich.')
      await findRefresh()
      expect((await findAlbumBox()).selectedOptions[0].textContent).toBe('Choose an album')
    })

    it('shows its groups and when they were read, with the zone', async () => {
      const { fake, resolve } = await pickPorto()

      resolve(anAlbumView({ groups: [aGroupView({ name: '2026-12/trams' })] }))

      await screen.findByText('2026-12/trams')
      expect(fake.chooseAlbum).toHaveBeenCalledWith(anAlbum('album-2', 'Porto'))
      expect(
        screen.getByText('Read from Immich on Fri 1 January 2027, 10:42 Europe/Paris (UTC+1)'),
      ).toBeDefined()
    })
  })

  it('reads the album again from "Refresh"', async () => {
    const fake = renderPosts(anAlbumView(), '#/groups')
    fake.refresh.mockResolvedValue(anAlbumView({ groups: [aGroupView({ name: '2026-12/boats' })] }))

    fireEvent.click(await findRefresh())

    await screen.findByText('2026-12/boats')
  })

  it('shows why the albums could not be listed, with the saved groups and album', async () => {
    const view = anAlbumView({ groups: [aGroupView({ name: '2026-12/trams' })] })
    const fake = aPostsApi({}, view)
    fake.listAlbums.mockRejectedValue(new Error('Could not reach Immich.'))
    renderPosts(view, '#/groups', fake)

    expect((await screen.findByRole('alert')).textContent).toBe('Could not reach Immich.')
    expect(screen.getByText('2026-12/trams')).toBeDefined()
    expect((await findAlbumBox()).selectedOptions[0].textContent).toBe('Lisbon')
  })

  it('says how to make a group when the album has none', async () => {
    renderPosts(anAlbumView(), '#/groups')

    const text = await screen.findByText(/^No group in this album yet/)

    expect(text.textContent).toBe(
      'No group in this album yet. Make one under Ungrouped, or tag its photos like cullgull/2026-12/lisbon-trams and press "Refresh".',
    )
    expect(text.querySelector('a')?.getAttribute('href')).toBe('#/ungrouped')
  })

  it.each([
    [3, '3 photos are tagged cullgull/trams', 'Tag them like'],
    [1, '1 photo is tagged cullgull/trams', 'Tag it like'],
  ])('says what to do with %i photos whose tag does not fit', async (photoCount, start, advice) => {
    renderPosts(anAlbumView({ strayTags: [{ tagName: 'cullgull/trams', photoCount }] }), '#/groups')

    await screen.findByText(
      `${start}, which does not fit cullgull/{year}-{month}/{title}. ${advice} cullgull/2026-12/lisbon-trams, then press "Refresh".`,
    )
  })

  it('says so when the limits could not be read', async () => {
    renderPosts(
      anAlbumView({ limitsWarning: 'Could not read the limits of pixelfed.example.' }),
      '#/groups',
    )

    await screen.findByText('Could not read the limits of pixelfed.example.')
  })

  it('has a row with the title, and the tag under it, when the group has one', async () => {
    const group = aGroupView({ title: 'Trams', name: '2026-12/trams' })
    renderPosts(anAlbumView({ groups: [group] }), '#/groups')

    const text = await screen.findByText('2026-12/trams, 1 photo')

    expect(text.closest('a')?.textContent).toBe('Trams2026-12/trams, 1 photo')
  })

  it.each<[string, DeliveryView, string]>([
    ['Sending photo 2 of 4', aProgress(1, false), 'false'],
    ['Making the post', aProgress(4, false), 'false'],
    ['Making the post', aProgress(4, true), 'false'],
    ['Failed', { ...settled, state: 'failed', reason: 'No' }, 'true'],
    ['Unknown', { ...settled, state: 'unknown' }, 'true'],
  ])('says "%s" after the count of a group', async (words, delivery, warns) => {
    renderPosts(
      anAlbumView({ groups: [aGroupView({ name: '2026-12/trams', delivery })] }),
      '#/groups',
    )

    const text = await screen.findByText(`, ${words}`)

    expect(text.dataset.warns).toBe(warns)
    expect(text.closest('a')?.textContent).toBe(`2026-12/trams1 photo, ${words}`)
  })

  it.each<[string, Partial<GroupView>, string]>([
    ['2 photos', { photos: [aPhotoView(), aPhotoView({ assetId: 'b' })] }, 'false'],
    [
      '1 photo, one has two tags, 1 video left out',
      { photos: [tagged('a')], videoCount: 1 },
      'true',
    ],
    [
      '3 photos, 2 have two tags, 2 videos left out',
      { photos: [tagged('a'), tagged('b'), aPhotoView({ assetId: 'c' })], videoCount: 2 },
      'true',
    ],
  ])('has a row saying "%s", which leads to its group', async (line, fields, warns) => {
    renderPosts(anAlbumView({ groups: [aGroupView({ postId: 12, ...fields })] }), '#/groups')

    const text = await screen.findByText(line)

    expect(text.dataset.warns).toBe(warns)
    expect(text.closest('a')?.getAttribute('href')).toBe('#/groups/12')
  })

  describe('with a Queue', () => {
    const groups = [1, 2].map((postId) => aGroupView({ postId, title: `Group ${postId}` }))

    it('leaves the queued groups out', async () => {
      renderPosts(anAlbumView({ groups, queue: aQueueView({ postIds: [1] }) }), '#/groups')

      await screen.findByText('Group 2')

      expect(screen.queryByText('Group 1')).toBeNull()
      expect(screen.queryByRole('link', { name: 'Open Queue' })).toBeNull()
    })

    it('marks one that left by itself', async () => {
      const removal = {
        postId: 2,
        name: 'Group 2',
        reason: 'No',
        removedAt: '2027-01-01T09:42:00Z',
      }
      renderPosts(anAlbumView({ groups, queue: aQueueView({ removals: [removal] }) }), '#/groups')

      const text = await screen.findByText(', left the Queue')

      expect(text.dataset.warns).toBe('true')
      expect(text.closest('a')?.getAttribute('href')).toBe('#/groups/2')
    })

    it('leads to the Queue when every group is in it', async () => {
      renderPosts(anAlbumView({ groups, queue: aQueueView({ postIds: [1, 2] }) }), '#/groups')

      await screen.findByText('Every group is in the Queue.')

      expect(screen.getByRole('link', { name: 'Open Queue' }).getAttribute('href')).toBe('#/queue')
    })
  })
})
