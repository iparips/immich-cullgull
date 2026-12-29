import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DecodedPhoto, FullSizeLoader } from '../../../../compare'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { PhotoTile } from '../photo-tile'

type Status = ReturnType<FullSizeLoader['getStatus']>

describe('PhotoTile', () => {
  const renderTile = (
    status: Status,
    decoded: DecodedPhoto | null = null,
    fields: Partial<ComponentProps<typeof PhotoTile>> = {},
  ) => {
    const ports = { downloadFn: vi.fn(), decodeFn: vi.fn(), onChange: vi.fn() }
    const loader = new FullSizeLoader(ports, 1_000)
    vi.spyOn(loader, 'getStatus').mockReturnValue(status)
    vi.spyOn(loader, 'getDecoded').mockReturnValue(decoded)
    const marks = { isPicked: false, isCulled: false, isFocused: false }
    const props = { ...marks, photo: aPhoto({ id: 'a' }), loader, otherAlbums: [] }
    return render(<PhotoTile {...props} hasMarkButtons {...fields} />).container
  }

  afterEach(cleanup)

  it('shows the preview while full size is loading', () => {
    const tile = renderTile('loading')

    expect(tile.querySelector('img')?.getAttribute('src')).toBe('/api/photos/a/preview')
    expect(tile.querySelectorAll('canvas')).toHaveLength(0)
    expect(tile.querySelector('.status')).toBeNull()
  })

  it.each([
    ['has', true, ['Pick', 'Cull', '☆', 'Archive']],
    ['leaves out', false, []],
  ])('%s the buttons that change it when hasMarkButtons is %s', (_, hasMarkButtons, expected) => {
    const buttons = renderTile('ready', null, { hasMarkButtons }).querySelectorAll('[data-action]')

    expect([...buttons].map(({ textContent }) => textContent)).toEqual(expected)
  })

  it.each([
    ['a button', true, 'BUTTON'],
    ['a plain star', false, 'SPAN'],
  ])('shows a favourite with %s when hasMarkButtons is %s', (_, hasMarkButtons, tagName) => {
    renderTile('ready', null, { hasMarkButtons, photo: aPhoto({ id: 'a', isFavourite: true }) })

    const star = screen.getByLabelText('Favourite')
    expect({ tagName: star.tagName, text: star.textContent }).toEqual({ tagName, text: '★' })
  })

  it.each([
    ['nothing', {}, 'tile'],
    ['picked', { isPicked: true }, 'tile picked'],
    ['culled', { isCulled: true }, 'tile culled'],
    ['starred', { photo: aPhoto({ id: 'a', isFavourite: true }) }, 'tile starred'],
  ])('has the class for its colour when %s', (_, fields, expected) => {
    const tile = renderTile('ready', null, fields).querySelector('li')

    expect(tile?.className).toBe(expected)
  })

  it.each([
    ['the size of the file', 4_210_000, '4.21 MB'],
    ['no size when Immich does not know it', null, undefined],
  ])('shows %s', (_, fileSizeBytes, expected) => {
    const tile = renderTile('ready', null, { photo: aPhoto({ id: 'a', fileSizeBytes }) })

    expect(tile.querySelector('.file-size')?.textContent).toBe(expected)
  })

  it('shows when the photo was taken', () => {
    const takenAt = '2026-02-28T04:52:05.000Z'

    const tile = renderTile('ready', null, { photo: aPhoto({ id: 'a', takenAt }) })

    expect(tile.querySelector('time')?.dateTime).toBe(takenAt)
  })

  it('adds the canvases once the photo is opened', () => {
    const [full, half] = [document.createElement('canvas'), document.createElement('canvas')]

    const tile = renderTile('ready', new DecodedPhoto(full, half))

    expect([...tile.querySelectorAll('canvas')]).toEqual([half, full])
  })

  it('reads the preview once more when it fails, and no more than that', () => {
    const preview = renderTile('loading').querySelector('img') as HTMLImageElement
    const setAttribute = vi.spyOn(preview, 'setAttribute')

    fireEvent.error(preview)
    fireEvent.error(preview)

    expect(setAttribute.mock.calls).toEqual([['src', '/api/photos/a/preview']])
  })

  it('reads the preview and the full size again with "Try again"', () => {
    const retry = vi.spyOn(FullSizeLoader.prototype, 'retry')
    const preview = renderTile('failed').querySelector('img') as HTMLImageElement
    const setAttribute = vi.spyOn(preview, 'setAttribute')

    fireEvent.click(screen.getByText('Try again'))

    expect(setAttribute.mock.calls).toEqual([['src', '/api/photos/a/preview']])
    expect(retry.mock.calls).toEqual([['a']])
    retry.mockRestore()
  })

  it('has no "Try again" unless the full size failed', () => {
    renderTile('reduced')

    expect(screen.queryByText('Try again')).toBeNull()
  })

  it.each([
    ['failed', 'Full size failed to load', 'Full size failed to load'],
    ['preview-only', 'Preview size only', 'Preview size only'],
    ['reduced', 'Reduced detail', 'Cull or take out some photos to see the rest sharper'],
  ] as const)('labels a photo that is %s, with a hint', (status, label, hint) => {
    const element = renderTile(status).querySelector('.status')

    expect(element?.textContent).toBe(label)
    expect(element?.getAttribute('title')).toBe(hint)
  })
})
