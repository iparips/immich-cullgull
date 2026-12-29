import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { AlbumGrid } from '../album-grid'

describe('AlbumGrid', () => {
  /** Gives the photos whose favourite F changes. The first photo has the focus. */
  const pressF = (favouriteIds: string[], startSelectedIds: string[]) => {
    const photos = ['a', 'b', 'c'].map((id) =>
      aPhoto({ id, isFavourite: favouriteIds.includes(id) }),
    )
    const session = aCullSession({ state: aCullState({ photos }) })
    render(<AlbumGrid {...albumGridProps()} {...{ session, startSelectedIds }} />)
    fireEvent.keyDown(document.body, { key: 'f' })
    return vi.mocked(session.toggleFavourite).mock.calls.map(([id]) => id)
  }

  afterEach(cleanup)

  it.each<[string, string[], string[], string[]]>([
    ['the focused photo when none is selected', [], [], ['a']],
    ['the focused photo when one other is selected', [], ['b'], ['a']],
    ['all selected when none is a favourite', [], ['b', 'c'], ['b', 'c']],
    ['only the selected that are not favourites yet', ['b'], ['b', 'c'], ['c']],
    ['all selected when each is a favourite', ['b', 'c'], ['b', 'c'], ['b', 'c']],
  ])('changes with F %s', (_, favouriteIds, selectedIds, expected) => {
    expect(pressF(favouriteIds, selectedIds)).toEqual(expected)
  })
})
