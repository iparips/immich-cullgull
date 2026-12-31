import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps, ImgHTMLAttributes } from 'react'
import type Cropper from 'react-easy-crop'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCropStart } from '../../../../testUtils/a-crop-start'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { stubElementSize, stubResizeObserver } from '../../../../testUtils/fake-layout'
import type { CropStart } from '../../../../wire/models/crops/crop-start'
import type { CullSession } from '../../../session/cull-session'
import { CropView } from '../crop-view'

type CropperProps = ComponentProps<typeof Cropper>

const library = vi.hoisted(() => ({ props: null as unknown }))
vi.mock('react-easy-crop', () => ({
  default: (props: CropperProps) => {
    library.props = props
    return <img {...(props.mediaProps as ImgHTMLAttributes<HTMLImageElement>)} src={props.image} />
  },
}))

describe('CropView', () => {
  let fake: ReturnType<typeof aPageApi>
  let onClose: () => void
  let session: CullSession
  const photo = aPhoto({ id: 'a', fileName: 'a.jpg', isEdited: true, pictureVersion: 'v2' })
  const getCropper = () => library.props as CropperProps
  const getButton = (label: string) => screen.getByText<HTMLButtonElement>(label)
  const getSlider = () => screen.getByRole<HTMLInputElement>('slider')
  const getPressed = () =>
    [...document.querySelectorAll('[aria-pressed="true"]')].map(({ textContent }) => textContent)

  const renderTool = (fields: Partial<CullSession> = {}) => {
    session = aCullSession(fields)
    render(<CropView api={fake.api} {...{ session, photo, onClose }} />)
  }
  const openTool = async (start: CropStart = aCropStart(), fields: Partial<CullSession> = {}) => {
    fake.readCropStart.mockResolvedValue(start)
    renderTool(fields)
    await screen.findByAltText('a.jpg')
    act(() => getCropper().setMediaSize?.({ ...start.size, naturalWidth: 1, naturalHeight: 1 }))
  }

  beforeEach(() => {
    fake = aPageApi()
    onClose = vi.fn()
    stubResizeObserver()
    stubElementSize(1000, 1000)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('shows that the photo is being opened, then the photo without its crop', async () => {
    fake.readCropStart.mockResolvedValue(aCropStart())

    renderTool()

    expect(screen.getByText('Opening the photo')).toBeTruthy()
    const image = await screen.findByAltText<HTMLImageElement>('a.jpg')
    expect(image.getAttribute('src')).toBe('/api/photos/a/preview')
    expect(getCropper().style?.mediaStyle).toEqual({ visibility: 'hidden' })
  })

  it('says why when the photo cannot be read, and still closes', async () => {
    fake.readCropStart.mockRejectedValue(new Error('It has no size.'))
    renderTool()
    await screen.findByText('The photo could not be opened for cropping. It has no size.')

    fireEvent.click(getButton('Cancel (Esc)'))

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('presses the shape and the orientation chosen', async () => {
    await openTool()
    expect(getPressed()).toEqual(['Landscape', 'Original'])

    fireEvent.click(getButton('3:2'))
    fireEvent.click(getButton('Portrait'))

    expect(getPressed()).toEqual(['Portrait', '3:2'])
    expect(getCropper().cropSize).toEqual({ width: 600, height: 900 })
  })

  it('disables the orientations for a square', async () => {
    await openTool()

    fireEvent.click(getButton('1:1'))

    expect(getPressed()).toEqual(['1:1'])
    expect(getButton('Landscape').disabled).toBe(true)
    expect(getButton('Portrait').disabled).toBe(true)
  })

  it('tilts the photo with the slider, and shows its degrees and a finer grid', async () => {
    await openTool()
    expect(screen.queryByText(/^Saves a new photo/)).toBeNull()

    fireEvent.change(getSlider(), { target: { value: '2.3' } })

    expect(getCropper().transform).toContain('rotate(2.3deg)')
    expect(screen.getByText('2.3°')).toBeTruthy()
    expect(getCropper().classes).toEqual({ cropAreaClassName: 'tilting' })
    expect(screen.getByText('Saves a new photo, and archives the original.')).toBeTruthy()
  })

  it('warns that a live photo loses its motion', async () => {
    await openTool(aCropStart({ isLivePhoto: true }))

    const warning = 'Saves a new photo without the motion, and archives the original.'
    expect(screen.getByText(warning)).toBeTruthy()
  })

  it("moves the frame with a drag, and never past the photo's edge", async () => {
    await openTool()
    fireEvent.click(getButton('1:1'))

    act(() => getCropper().onCropChange({ x: 9999, y: 9999 }))
    fireEvent.click(getButton('Save (Enter)'))

    const [[photoId, frame]] = vi.mocked(session.saveCrop).mock.calls
    expect(photoId).toBe('a')
    expect(frame).toEqual({ centreX: 1500, centreY: 1500, width: 3000, height: 3000, tilt: 0 })
  })

  it('takes a whole drag back with Cmd+Z, then the shape chosen before it', async () => {
    await openTool()
    const choose = (label: string) => {
      fireEvent.pointerDown(getButton(label))
      fireEvent.click(getButton(label))
    }
    const undo = () => fireEvent.keyDown(document.body, { key: 'z', metaKey: true })
    choose('1:1')
    const { crop } = getCropper()

    fireEvent.pointerDown(screen.getByAltText('a.jpg'))
    act(() => getCropper().onCropChange({ x: 50, y: 0 }))
    act(() => getCropper().onCropChange({ x: 100, y: 0 }))
    expect(getCropper().crop.x).toBeCloseTo(100)

    undo()
    expect(getCropper().crop).toEqual(crop)
    expect(getPressed()).toEqual(['1:1'])
    undo()
    expect(getPressed()).toEqual(['Landscape', 'Original'])
  })

  it('zooms at the pointer, though the crop reported first lies outside the old frame', async () => {
    await openTool()
    const { onCropChange, onZoomChange, zoom } = getCropper()

    act(() => {
      onCropChange({ x: 100, y: 0 })
      onZoomChange?.(zoom * 2)
    })

    expect(getCropper().crop.x).toBeCloseTo(100)
    expect(getCropper().zoom).toBeCloseTo(zoom * 2)
  })

  it('goes back to the start on Reset', async () => {
    await openTool()
    fireEvent.click(getButton('16:9'))

    fireEvent.click(getButton('Reset (R)'))

    expect(getPressed()).toEqual(['Landscape', 'Original'])
    expect(getButton('Save (Enter)').title).toBe('Nothing has changed')
  })

  it("takes away the library's own keys", async () => {
    await openTool()
    const { zoom, cropperProps } = getCropper()

    act(() => cropperProps.onKeyDown?.({} as never))

    expect(cropperProps.tabIndex).toBe(-1)
    expect(getCropper().zoom).toBe(zoom)
  })

  it('blacks out what the crop cuts off with L, until L is pressed again', async () => {
    await openTool()

    fireEvent.keyDown(document.body, { key: 'l' })
    expect(document.querySelector('.lights-out')).toBeTruthy()

    fireEvent.keyDown(document.body, { key: 'l' })
    expect(document.querySelector('.lights-out')).toBeNull()
  })

  it('does the same with its button, which stays pressed meanwhile', async () => {
    await openTool()

    fireEvent.click(getButton('Black out (L)'))
    expect(document.querySelector('.lights-out')).toBeTruthy()
    expect(getPressed()).toContain('Black out (L)')

    fireEvent.click(getButton('Black out (L)'))
    expect(document.querySelector('.lights-out')).toBeNull()
  })

  it('disables every control, and says so, while a crop is saved', async () => {
    await openTool(aCropStart(), { isMoving: true })
    expect(document.querySelector('.frame-corners')).toBeNull()

    const enabled = screen.getAllByRole<HTMLButtonElement>('button').filter((b) => !b.disabled)
    expect(enabled).toEqual([])
    expect(getSlider().disabled).toBe(true)
    expect(getButton('Saving').title).toBe('Saving')
  })
})
