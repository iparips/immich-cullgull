import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { OtherAlbums } from '../other-albums'

const ALBUMS = [
  { id: 'album-2', name: 'Photo Frame' },
  { id: 'album-3', name: 'Best' },
]

describe('OtherAlbums', () => {
  afterEach(cleanup)

  it.each([
    ['says it is checking while they are still being read', null, 'Checking other albums'],
    ['shows nothing when there is no other album', [], ''],
    ['lists both of two other albums', ALBUMS, 'Also in Photo Frame, Best'],
  ])('%s', (_, albums, text) => {
    expect(render(<OtherAlbums albums={albums} />).container.textContent).toBe(text)
  })

  it('has both names of two other albums in its title', () => {
    render(<OtherAlbums albums={ALBUMS} />)

    expect(screen.getByText(/^Also in/).title).toBe('Photo Frame, Best')
  })
})
