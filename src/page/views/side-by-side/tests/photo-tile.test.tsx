import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DecodedPhoto, FullSizeLoader } from '../../../../compare'
import { aPhoto } from '../../../../testUtils/a-photo'
import { PhotoTile } from '../photo-tile'

type Status = ReturnType<FullSizeLoader['getStatus']>

describe('PhotoTile', () => {
  const renderTile = (status: Status, decoded: DecodedPhoto | null = null) => {
    const ports = { downloadFn: vi.fn(), decodeFn: vi.fn(), onChange: vi.fn() }
    const loader = new FullSizeLoader(ports, 1_000)
    vi.spyOn(loader, 'getStatus').mockReturnValue(status)
    vi.spyOn(loader, 'getDecoded').mockReturnValue(decoded)
    const photo = aPhoto({ id: 'a' })
    return render(
      <PhotoTile
        photo={photo}
        loader={loader}
        otherNames={[]}
        isPicked={false}
        isCulled={false}
        isToArchive={false}
        isFocused={false}
      />,
    ).container
  }

  afterEach(cleanup)

  it('shows the preview while full size is loading', () => {
    const tile = renderTile('loading')

    expect(tile.querySelector('img')?.getAttribute('src')).toBe('/api/photos/a/preview')
    expect(tile.querySelectorAll('canvas')).toHaveLength(0)
    expect(tile.querySelector('.status')).toBeNull()
  })

  it('adds the canvases once the photo is opened', () => {
    const [full, half] = [document.createElement('canvas'), document.createElement('canvas')]

    const tile = renderTile('ready', new DecodedPhoto(full, half))

    expect([...tile.querySelectorAll('canvas')]).toEqual([half, full])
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
