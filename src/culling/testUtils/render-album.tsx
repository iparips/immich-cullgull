import { cleanup, render } from '@testing-library/react'
import { App } from '../page/views/app'
import type { NamedAlbum } from '../../shared/wire/models/album-summary'
import type { aPageApi } from './a-page-api'

/** Renders the page at the address of one view of the album, such as '/photo/a', or of its grid. */
export function renderAlbum(
  fake: ReturnType<typeof aPageApi>,
  { id, name }: NamedAlbum,
  view = '',
): void {
  const album = { id, name, photoCount: 1, createdAt: '2026-05-01T10:00:00.000Z' }
  fake.listAlbums.mockResolvedValue([album])
  window.history.pushState(null, '', `/album/${id}${view}`)
  render(<App api={fake.api} />)
}

/** Renders the page afresh. The address and what the browser keeps with it stay. */
export function reloadPage({ api }: ReturnType<typeof aPageApi>): void {
  cleanup()
  render(<App api={api} />)
}
