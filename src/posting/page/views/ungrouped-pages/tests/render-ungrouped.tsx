import { act, fireEvent, screen } from '@testing-library/react'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import type { PostsView } from '../../../../wire/models/posts-view'
import { anAlbumView, renderPosts } from '../../group-pages/tests/render-posts'

/** An album whose loose photos have those IDs, each taken a day after the one before. */
export function aLooseView(ids: string, fields: Partial<PostsView> = {}): PostsView {
  const loosePhotos = [...ids].map((id, index) =>
    aPhoto({ id, fileName: `${id}.jpg`, takenAt: new Date(2026, 11, index + 1).toISOString() }),
  )
  return anAlbumView({ loosePhotos, ...fields })
}

/** The Ungrouped page, with the grid laid out by stubGridLayout. */
export async function renderUngrouped(view: PostsView) {
  const fake = renderPosts(view, '#/ungrouped')
  await screen.findByRole('link', { current: 'page' })
  return fake
}

export const clickPhoto = (id: string, init: object = {}) =>
  fireEvent.click(screen.getByAltText(`${id}.jpg`), init)

export const press = (key: string, target: Element | Window = window) =>
  act(() => void fireEvent.keyDown(target, { key }))

const readIds = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].map(({ dataset }) => dataset.photoId)

export const readShown = () => readIds('.cell')
export const readSelected = () => readIds('.cell[aria-selected="true"]')
export const readFocused = () => readIds('.cell[aria-current="true"]')
