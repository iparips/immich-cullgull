import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { OtherAlbums } from '../other-albums'

describe('OtherAlbums', () => {
  afterEach(cleanup)

  it.each([
    ['says it is checking while names are still being read', null, 'Checking other albums'],
    ['shows nothing when there is no other album', [], ''],
    ['lists both of two other albums', ['Photo Frame', 'Best'], 'Also in Photo Frame, Best'],
  ])('%s', (_, names, text) => {
    expect(render(<OtherAlbums names={names} />).container.textContent).toBe(text)
  })
})
