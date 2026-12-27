import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../testUtils/a-photo'
import type { CullSession } from '../../../session/cull-session'
import { ReviewView } from '../review-view'

const photos = ['keeper', 'b', 'c', 'd'].map((id) =>
  aPhoto({ id, fileName: `${id}.jpg`, isVideo: id === 'd' }),
)
const otherAlbumNames = { b: ['Photo Frame'], c: ['Best', 'All Photos'], keeper: ['Best'] }
const getShownNames = () => screen.queryAllByRole('img').map((image) => image.getAttribute('alt'))
const getConfirm = () => screen.getByText<HTMLButtonElement>(/^Move \d+ photos to the trash$/)
const getOthersCount = () => screen.getByText(/of them in other albums/)

describe('ReviewView', () => {
  const renderReview = (fields: Partial<CullSession> = {}) => {
    const state = aCullState({ photos, pickedIds: ['keeper'] })
    const session = aCullSession({ state, otherAlbumNames, ...fields })
    render(<ReviewView session={session} onClose={vi.fn()} />)
    return session
  }

  afterEach(cleanup)

  it('shows every unpicked photo with its other albums, and both counts', () => {
    renderReview()

    expect(getShownNames()).toEqual(['b.jpg', 'c.jpg', 'd.jpg'])
    expect(screen.getByText('Also in Photo Frame')).toBeTruthy()
    expect(getConfirm().textContent).toBe('Move 3 photos to the trash')
    expect(getOthersCount().textContent).toBe('2 of them in other albums')
  })

  it('shows only the photos in other albums when their count is clicked', () => {
    renderReview()

    fireEvent.click(getOthersCount())

    expect(getShownNames()).toEqual(['b.jpg', 'c.jpg'])
  })

  it('lowers both counts and leaves the photo out of the trash when it is taken out', () => {
    const session = renderReview()

    fireEvent.click(screen.getByAltText('b.jpg'))
    fireEvent.click(getConfirm())

    expect(getOthersCount().textContent).toBe('1 of them in other albums')
    expect(session.trashSelection).toHaveBeenCalledWith(['c', 'd'])
  })

  it('takes the focused photo out with Space', () => {
    renderReview()

    fireEvent.keyDown(document.body, { key: ' ' })

    expect(getConfirm().textContent).toBe('Move 2 photos to the trash')
  })

  it.each<[string, Partial<CullSession>]>([
    [
      'Pick a photo to keep first',
      { state: aCullState({ photos: photos.slice(1), pickedIds: [] }) },
    ],
    [
      'Nothing to delete',
      { state: aCullState({ photos: photos.slice(0, 1), pickedIds: ['keeper'] }) },
    ],
    ['Saving picks and culls', { hasUnsavedMarks: true }],
    ['Checking other albums', { otherAlbumNames: null }],
    ["Immich's trash is off", { isTrashOn: false }],
  ])('disables confirm, saying "%s"', (reason, fields) => {
    renderReview(fields)

    expect(getConfirm().disabled).toBe(true)
    expect(document.querySelector('.blocker')?.textContent).toBe(reason)
  })
})
