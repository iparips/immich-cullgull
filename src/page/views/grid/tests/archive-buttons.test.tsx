import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import type { CullSession } from '../../../session/cull-session'
import { ArchiveMarkedButton } from '../archive-marked-button'
import { ArchiveSelectedButton } from '../archive-selected-button'

describe('the archive buttons of the grid', () => {
  const state = aCullState({ toArchiveIds: ['a', 'b'] })

  const renderButtons = (fields: Partial<CullSession>, selectedIds: string[]) => {
    const session = aCullSession(fields)
    render(
      <>
        <ArchiveMarkedButton session={session} />
        <ArchiveSelectedButton session={session} selectedIds={new Set(selectedIds)} />
      </>,
    )
    return session
  }

  afterEach(cleanup)

  it('archives the marked photos from ArchiveMarkedButton', () => {
    const session = renderButtons({ state }, [])

    fireEvent.click(screen.getByText('Archive the 2 marked'))

    expect(session.archiveMarked).toHaveBeenCalledOnce()
  })

  it('archives the selected photos from ArchiveSelectedButton', () => {
    const session = renderButtons({}, ['a', 'b', 'c'])

    fireEvent.click(screen.getByText('Archive the 3 selected'))

    expect(session.archivePhotos).toHaveBeenCalledWith(['a', 'b', 'c'])
  })

  it('shows neither when no photo is marked or selected', () => {
    renderButtons({}, [])

    expect(screen.queryAllByRole('button')).toEqual([])
  })

  it('disables both and says why while a mark is being saved', () => {
    renderButtons({ state, hasUnsavedMarks: true }, ['a'])

    const buttons = screen.getAllByRole<HTMLButtonElement>('button')
    expect(buttons.map(({ disabled }) => disabled)).toEqual([true, true])
    expect(screen.getAllByText('Saving marks')).toHaveLength(2)
  })
})
