import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { aGroupView, aPublishedPostView } from '../../../../testUtils/a-posts-view'
import type { DeliveryView } from '../../../../wire/models/delivery-view'
import type { PostsView } from '../../../../wire/models/posts-view'
import {
  aLooseView,
  clickPhoto,
  press,
  readSelected,
  readShown,
  renderUngrouped,
} from './render-ungrouped'

const TRAMS = { tagName: 'cullgull/2026-12/trams', title: 'Trams' }
const published = {
  photo: aPhoto({ id: 'x', fileName: 'x.jpg', takenAt: '2026-12-25T10:00:00.000Z' }),
  publishedAt: '2026-12-28T10:00:00.000Z',
}

describe('UngroupedPage, with published photos and closed groups', () => {
  let removeLayout: () => void
  const getTick = () => screen.getByRole<HTMLInputElement>('checkbox', { name: 'Show published' })
  const renderPage = (ids: string, fields: Partial<PostsView> = {}) =>
    renderUngrouped(aLooseView(ids, { publishedPhotos: [published], ...fields }))

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
  })

  it('shows no published photo at first', async () => {
    await renderPage('ab')

    expect(getTick().checked).toBe(false)
    expect(readShown()).toEqual(['a', 'b'])
  })

  it('shows them with their day once ticked, and counts them nowhere', async () => {
    await renderPage('ab')

    fireEvent.click(getTick())

    expect(readShown()).toEqual(['a', 'b', 'x'])
    const day = screen.getByText('Published 28 December 2026 Europe/Paris')
    expect(day.closest<HTMLElement>('.cell')?.dataset.photoId).toBe('x')
    expect(screen.getByRole('link', { name: 'Ungrouped 2' })).toBeDefined()
  })

  it('forgets a published photo that was selected once unticked', async () => {
    await renderPage('ab')
    fireEvent.click(getTick())
    clickPhoto('a')
    clickPhoto('x')
    expect(readSelected()).toEqual(['a', 'x'])

    fireEvent.click(getTick())

    expect(readSelected()).toEqual(['a'])
  })

  it('has the tick within reach when every photo was published', async () => {
    await renderPage('')

    fireEvent.click(getTick())

    expect(readShown()).toEqual(['x'])
  })

  const aDelivery = (state: DeliveryView['state']): DeliveryView => ({
    state,
    reason: null,
    fault: null,
    checkAfter: null,
    progress: null,
  })

  it('offers to add to a failed group, and to none that is on its way', async () => {
    const groups = (['publishing', 'unknown', 'failed'] as const).map((state, index) =>
      aGroupView({ postId: index + 1, title: state, delivery: aDelivery(state) }),
    )
    await renderPage('ab', { groups })

    fireEvent.contextMenu(screen.getByAltText('a.jpg'))

    const offers = screen.getAllByRole('button', { name: /^Add to/ })
    expect(offers.map(({ textContent }) => textContent)).toEqual(['Add to failed'])
  })

  it.each<[string, Partial<PostsView>, string]>([
    [
      'published',
      { history: [aPublishedPostView(TRAMS)] },
      'Trams was published already. Type another slug.',
    ],
    [
      'unknown',
      { groups: [aGroupView({ ...TRAMS, delivery: aDelivery('unknown') })] },
      'Trams can no longer be changed. Type another slug.',
    ],
  ])('takes no slug of a post that is %s', async (_, fields, words) => {
    await renderPage('ab', fields)
    clickPhoto('a')
    press('g')

    fireEvent.change(screen.getByLabelText('Slug'), { target: { value: '2026-12/trams' } })

    expect(screen.getByText(words).dataset.warns).toBe('true')
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Group' }).disabled).toBe(true)
  })
})
