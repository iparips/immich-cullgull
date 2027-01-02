import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { anAccountView } from '../../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView, aQueueView } from '../../../../testUtils/a-posts-view'
import type { PostsView } from '../../../../wire/models/posts-view'
import { anAlbumView, renderPosts } from '../../group-pages/tests/render-posts'

describe('InboxPage', () => {
  const groups = [aGroupView({ postId: 12, title: 'Trams', caption: '' })]
  const renderInbox = async (view: PostsView, account = anAccountView()) => {
    const fake = renderPosts(view, '', aPostsApi({ account }, view))
    await screen.findByRole('heading', { name: 'What needs you' })
    await screen.findByText(`${account.username} on ${account.server}`)
    return fake
  }

  afterEach(cleanup)

  it('opens without an address, with the number of its lines in the bar', async () => {
    await renderInbox(anAlbumView({ groups }))

    const link = screen.getByRole('link', { name: 'Inbox 1' })
    expect(link.getAttribute('aria-current')).toBe('page')
    expect(screen.getByText('Write a caption.')).toBeDefined()
  })

  it('leads from the line of a group to its page', async () => {
    await renderInbox(anAlbumView({ groups }))

    const link = screen.getByRole('link', { name: 'Open: Trams' })
    expect(link.getAttribute('href')).toBe('#/groups/12')
    expect(link.className).toBe('button main')
  })

  it('shows the first photo of a group, and its reason as a warning', async () => {
    await renderInbox(anAlbumView({ groups }))
    const [line] = within(screen.getByRole('main')).getAllByRole('listitem')

    expect(line.querySelector('img')?.getAttribute('src')).toBe('/api/photos/key-1?position=1')
    expect(within(line).getByText('Write a caption.').dataset.warns).toBe('true')
  })

  it('connects to the same server from the line on access', async () => {
    const fake = await renderInbox(anAlbumView({ groups }), anAccountView({ state: 'expired' }))
    const [line] = within(screen.getByRole('main')).getAllByRole('listitem')

    fireEvent.click(within(line).getByRole('button', { name: 'Connect again' }))

    expect(fake.startSignIn).toHaveBeenCalledWith('pixelfed.example')
    expect(screen.getByRole('link', { name: 'Open: Trams' }).className).toBe('button')
  })

  it('says so when nothing needs the user', async () => {
    await renderInbox(anAlbumView())

    expect(screen.getByText('Nothing needs you.')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Open Queue' })).toBeNull()
  })

  it('says how many are queued when nothing needs the user, and leads to the Queue', async () => {
    await renderInbox(anAlbumView({ groups: [aGroupView()], queue: aQueueView({ postIds: [12] }) }))

    expect(screen.getByText('Nothing needs you.')).toBeDefined()
    expect(screen.getByText('1 group is queued.')).toBeDefined()
    const link = screen.getByRole('link', { name: 'Open Queue' })
    expect(link.getAttribute('href')).toBe('#/queue')
  })

  it('leads to Groups to choose an album when there is none', async () => {
    await renderInbox(anAlbumView({ album: null }))

    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: 'Groups' }).getAttribute('href')).toBe('#/groups')
    expect(main.queryByText('Nothing needs you.')).toBeNull()
    expect(main.getByRole<HTMLButtonElement>('button', { name: 'Refresh' }).disabled).toBe(true)
  })
})
