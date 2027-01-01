import { render } from '@testing-library/react'
import { vi } from 'vitest'
import { App } from '../../app'
import { ZonedTimes } from '../../../zoned-times'
import type { PostsView } from '../../../../wire/models/posts-view'
import { aServerLimits } from '../../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aPostsView } from '../../../../testUtils/a-posts-view'

const album = { id: 'album-1', name: 'Lisbon' }

/** Of an account that is connected, with an album chosen. */
export function anAlbumView(fields: Partial<PostsView> = {}): PostsView {
  return aPostsView({
    album,
    readAt: '2027-01-01T09:42:00.000Z',
    limits: aServerLimits(),
    ...fields,
  })
}

/** The Posts page at an address such as #/groups/12. */
export function renderPosts(view: PostsView, hash = '', fake = aPostsApi({}, view)) {
  window.history.replaceState(null, '', `/${hash}`)
  render(<App api={fake.api} onApprove={vi.fn()} times={new ZonedTimes('Europe/Paris')} />)
  return fake
}
