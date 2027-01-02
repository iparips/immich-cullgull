import { fireEvent, screen } from '@testing-library/react'
import { anAccountView, aServerLimits } from '../../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView } from '../../../../testUtils/a-posts-view'
import type { DeliveryView } from '../../../../wire/models/delivery-view'
import type { GroupView } from '../../../../wire/models/posts-view'
import { anAlbumView, renderPosts } from '../../group-pages/tests/render-posts'

/** The page of a group called Trams, with an account connected unless given. */
export async function renderGroup(
  fields: Partial<GroupView> = {},
  account = anAccountView(),
  limits = aServerLimits(),
) {
  const view = aViewOf(fields, limits)
  const fake = aPostsApi({ account }, view)
  renderPosts(view, '#/groups/12', fake)
  await screen.findByRole('heading', { name: 'Trams' })
  await screen.findByText(`${account.username} on ${account.server}`)
  return fake
}

export function aViewOf(fields: Partial<GroupView>, limits = aServerLimits()) {
  return anAlbumView({ limits, groups: [aGroupView({ postId: 12, title: 'Trams', ...fields })] })
}

/** In none of its details, unless given. */
export function aDeliveryView(fields: Partial<DeliveryView> = {}): DeliveryView {
  const settled = { reason: null, fault: null, checkAfter: null, progress: null }
  return { state: 'unknown', ...settled, ...fields }
}

export function getButton(name: string): HTMLButtonElement {
  return screen.getByRole<HTMLButtonElement>('button', { name })
}

export function press(name: string): void {
  fireEvent.click(getButton(name))
}
