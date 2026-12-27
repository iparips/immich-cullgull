import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CullState } from '../../../../culling'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../testUtils/a-photo'
import { PHOTOS_PER_STEP } from '../../../hooks/grid/use-growing-count'
import { AlbumGrid } from '../album-grid'

const countCells = () => screen.getAllByRole('listitem').length
const getFocusedId = () =>
  document.querySelector<HTMLElement>('[aria-current="true"]')?.dataset.photoId
const chooseNewestFirst = () =>
  fireEvent.change(screen.getByLabelText('Sort photos'), { target: { value: 'newest' } })

const lastId = String(PHOTOS_PER_STEP)
const photos = Array.from({ length: PHOTOS_PER_STEP + 1 }, (_, index) =>
  aPhoto({ id: `${index}`, takenAt: new Date(Date.UTC(2026, 4, 1) + index).toISOString() }),
)

/** Keeps the changed state, as the session does. */
function TestGrid({ initial, ...fields }: { initial: CullState; viewedId?: string }) {
  const [state, setState] = useState(initial)
  const session = aCullSession({ state, update: (changeFn) => setState(changeFn) })
  return (
    <AlbumGrid
      session={session}
      viewedId={null}
      isUnpickedOnly={false}
      year={null}
      onYearChange={vi.fn()}
      canDeleteUnpicked
      onCompare={vi.fn()}
      onView={vi.fn()}
      onToggleUnpicked={vi.fn()}
      {...fields}
    />
  )
}

describe('AlbumGrid with more photos than it draws at once', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('draws the first photos, then the rest', () => {
    render(<TestGrid initial={aCullState({ photos })} />)
    expect(countCells()).toBe(PHOTOS_PER_STEP)

    act(() => vi.runAllTimers())

    expect(countCells()).toBe(photos.length)
  })

  it('gives every row the height and gap of GridRows', () => {
    render(<TestGrid initial={aCullState({ photos })} />)

    const { gridAutoRows, rowGap } = screen.getByRole('list').style
    expect({ gridAutoRows, rowGap }).toEqual({ gridAutoRows: '304px', rowGap: '10px' })
  })

  it('draws as far as the photo it starts at', () => {
    render(<TestGrid initial={aCullState({ photos })} viewedId={lastId} />)

    expect(getFocusedId()).toBe(lastId)
  })

  it('starts again from the first photo in a new order', () => {
    render(<TestGrid initial={aCullState({ photos })} />)
    act(() => vi.runAllTimers())

    chooseNewestFirst()

    expect(getFocusedId()).toBe(lastId)
    expect(countCells()).toBe(PHOTOS_PER_STEP)
  })
})

describe('AlbumGrid while photos are being trashed', () => {
  afterEach(cleanup)

  it('leaves the order and the focus alone', () => {
    const session = aCullSession({ isMoving: true })
    render(
      <AlbumGrid
        {...{ session, viewedId: null, isUnpickedOnly: false, year: null, canDeleteUnpicked: true }}
        {...{ onYearChange: vi.fn(), onCompare: vi.fn(), onView: vi.fn() }}
        onToggleUnpicked={vi.fn()}
      />,
    )

    chooseNewestFirst()

    expect(session.update).not.toHaveBeenCalled()
    expect(getFocusedId()).toBe('a')
  })
})
