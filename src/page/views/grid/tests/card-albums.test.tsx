import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stubCardRoom, stubResizeObserver } from '../../../../testUtils/fake-layout'
import type { NamedAlbum } from '../../../../wire/models/album-summary'
import { TextMeasurer } from '../../../hooks/grid/card/text-measurer'
import { CardAlbums } from '../card-albums'

const ALBUMS = ['Beach', 'Weekend walks', 'Prints'].map((name) => ({ id: `id of ${name}`, name }))

describe('CardAlbums', () => {
  let container: HTMLElement
  let rerender: (ui: React.ReactNode) => void
  let resize: () => void

  const renderAlbums = (albums: readonly NamedAlbum[] | null) => {
    ;({ container, rerender } = render(<CardAlbums albums={albums} />))
  }
  const getLines = () => [...container.querySelectorAll('p')].map(({ textContent }) => textContent)

  beforeEach(() => {
    resize = stubResizeObserver()
    stubCardRoom(3, 20)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it.each([
    ['says that it is checking while they are being read', null, ['Checking other albums']],
    ['shows nothing when there is no other album', [], []],
    ['names one album in a sentence', [ALBUMS[0]], ['Also in Beach']],
  ])('%s', (_, albums, expected) => {
    renderAlbums(albums)

    expect(getLines()).toEqual(expected)
  })

  it('draws a line for each of several, from Z to A, and has every name in the title', () => {
    renderAlbums(ALBUMS)

    expect(getLines()).toEqual(['Also in: - Prints', '- Weekend walks', '- Beach'])
    expect(container.querySelector('div')?.title).toBe('Weekend walks, Prints, Beach')
  })

  it('puts no name beside "Also in:" that would fill the line to its last pixel', () => {
    stubCardRoom(4, 'Also in: - Prints'.length)

    renderAlbums(ALBUMS)

    expect(getLines()).toEqual(['Also in: - Beach', '- Weekend walks', '- Prints'])
  })

  it.each([
    ['part of a third line', 2.9, ['Also in: - Prints', 'and 2 more']],
    ['less than one line', 0.5, ['In 3 other albums']],
  ])('counts whole lines, and at least one, with room for %s', (_, lineCount, expected) => {
    stubCardRoom(lineCount, 20)

    renderAlbums(ALBUMS)

    expect(getLines()).toEqual(expected)
  })

  it('draws the lines that fit when the albums arrive after the card', () => {
    renderAlbums(null)

    rerender(<CardAlbums albums={ALBUMS} />)

    expect(getLines()).toEqual(['Also in: - Prints', '- Weekend walks', '- Beach'])
  })

  it('draws the lines again to fit when the card loses room', () => {
    renderAlbums(ALBUMS)

    stubCardRoom(2, 20)
    act(() => resize())

    expect(getLines()).toEqual(['Also in: - Prints', 'and 2 more'])
  })

  it('is not drawn again when a resize leaves it the same room', () => {
    renderAlbums(ALBUMS)
    vi.mocked(TextMeasurer.measure).mockClear()

    act(() => resize())

    expect(TextMeasurer.measure).not.toHaveBeenCalled()
  })
})
