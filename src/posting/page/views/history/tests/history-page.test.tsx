import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aPublishedPostView } from '../../../../testUtils/a-posts-view'
import type { PublishedPostView } from '../../../../wire/models/published-post-view'
import { anAlbumView, renderPosts } from '../../group-pages/tests/render-posts'

describe('HistoryPage', () => {
  const history = [
    aPublishedPostView({ postId: 14, title: 'Trams' }),
    aPublishedPostView({ postId: 13, title: 'Boats' }),
    aPublishedPostView({
      postId: 12,
      name: '2026-11/doors',
      altTexts: ['A door', 'A red door'],
      publishedAt: '2026-11-27T10:00:00.000Z',
    }),
  ]
  const renderHistory = (posts: readonly PublishedPostView[], hash = '#/history') =>
    renderPosts(anAlbumView({ history: posts }), hash)
  const readHeadings = () =>
    within(screen.getByRole('main'))
      .getAllByRole('heading')
      .map(({ textContent }) => textContent)
  const readRows = () =>
    screen.getAllByRole('listitem').flatMap((item) => item.querySelector('a')?.textContent ?? [])

  afterEach(cleanup)

  it('opens the newest post when the address names none, with the others as earlier', async () => {
    renderHistory(history)

    await screen.findByRole('heading', { name: 'Trams' })

    expect(readHeadings()).toEqual(['Trams', 'Earlier'])
    const row = screen.getByText('2 photos, 27 November 2026 Europe/Paris').closest('a')
    expect(row?.textContent).toBe('2026-11/doors2 photos, 27 November 2026 Europe/Paris')
    expect(row?.getAttribute('href')).toBe('#/history/12')
    expect(readRows()).toHaveLength(2)
  })

  it('opens the older post that the address names, with the others under it', async () => {
    renderHistory(history, '#/history/13')

    await screen.findByRole('heading', { name: 'Boats' })

    expect(readHeadings()).toEqual(['Boats', 'Other posts'])
  })

  it('says when, where and by whom a post was published, with its tag beside its title', async () => {
    const publishedAt = '2027-01-01T13:05:00.000Z'
    renderHistory([aPublishedPostView({ title: 'Trams', name: '2026-12/trams', publishedAt })])

    await screen.findByText(
      'Published on Fri 1 January 2027, 14:05 Europe/Paris (UTC+1) to @ada on pixelfed.example, 1 photo',
    )

    expect(readHeadings()).toEqual(['Trams'])
    expect(screen.getByText('2026-12/trams')).toBeDefined()
  })

  it('shows the pictures and caption that were sent, and the link', async () => {
    const link = 'https://pixelfed.example/p/ada/77'
    const altTexts = ['A tram', 'A hill']
    renderHistory([aPublishedPostView({ postId: 14, caption: 'Trams at night', altTexts, link })])

    await screen.findByText('Trams at night')

    const images = screen.getAllByRole('img')
    expect(images.map((image) => [image.getAttribute('src'), image.getAttribute('alt')])).toEqual([
      ['/api/history/14/photos/1', 'A tram'],
      ['/api/history/14/photos/2', 'A hill'],
    ])
    const anchor = screen.getByRole('link', { name: 'Open on Pixelfed' })
    expect(anchor.getAttribute('href')).toBe(link)
  })

  it('keeps each alt text closed until its "Alt text" is clicked', async () => {
    renderHistory([aPublishedPostView({ altTexts: ['A tram', 'A hill'] })])
    const readOpen = () =>
      ['A tram', 'A hill'].map((altText) => screen.getByText(altText).closest('details')?.open)
    const secondLabel = await screen.findByLabelText('Alt text of photo 2')
    expect(readOpen()).toEqual([false, false])

    fireEvent.click(secondLabel)

    expect(readOpen()).toEqual([false, true])
  })

  it('says so, with nothing to open, when a photo was sent without alt text', async () => {
    renderHistory([aPublishedPostView({ altTexts: [''] })])

    await screen.findByText('No alt text')

    expect(screen.queryByText('Alt text')).toBeNull()
  })

  it.each([
    [1, '1 more photo has this tag, and was not posted. To post it, group it under Ungrouped.'],
    [
      2,
      '2 more photos have this tag, and were not posted. To post them, group them under Ungrouped.',
    ],
  ])('says that %i photos with its tag were not posted', async (unpostedCount, words) => {
    renderHistory([aPublishedPostView({ unpostedCount })])

    await screen.findByText(words)
  })

  it('says nothing of photos not posted when there are none', async () => {
    renderHistory([aPublishedPostView({ unpostedCount: 0 })])
    await screen.findByRole('link', { name: 'Open on Pixelfed' })

    expect(screen.queryByText(/not posted/)).toBeNull()
  })

  it('says so in the place of a picture that does not load', async () => {
    renderHistory([aPublishedPostView({ altTexts: ['A tram'] })])

    fireEvent.error(await screen.findByRole('img'))

    expect(
      screen.getByText('Immich did not give this picture. Open the post on Pixelfed to see it.'),
    ).toBeDefined()
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('says so when nothing was published', async () => {
    renderHistory([])

    await screen.findByText('Nothing published yet.')
  })

  it('says so when the post in the address is not there, above all that are', async () => {
    renderHistory(history, '#/history/99')

    await screen.findByText('This post is not in the History.')

    expect(readHeadings()).toEqual(['Other posts'])
    expect(readRows()).toHaveLength(3)
  })
})
