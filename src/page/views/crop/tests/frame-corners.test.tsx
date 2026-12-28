import { cleanup, fireEvent, render } from '@testing-library/react'
import { useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCropStart } from '../../../../testUtils/a-crop-start'
import { stubElementSize } from '../../../../testUtils/fake-layout'
import { CropDraft } from '../../../hooks/crop/crop-draft'
import { useOutsideTilt } from '../../../hooks/crop/dragging/use-outside-tilt'
import { FrameCorners } from '../frame-corners'

describe('dragging in the crop tool', () => {
  const start = aCropStart()
  const frameSize = { width: 800, height: 600 }
  const pressLibrary = vi.fn()
  let shown: CropDraft

  function Stage() {
    const areaRef = useRef<HTMLDivElement>(null)
    const [draft, setDraft] = useState(() => CropDraft.open(start))
    shown = draft
    const ports = { start, draft, frameSize, onChange: setDraft }
    return (
      <div id="stage" ref={areaRef} {...useOutsideTilt({ ...ports, areaRef })}>
        <div id="library" onMouseDown={pressLibrary} onTouchStart={pressLibrary} />
        <FrameCorners {...ports} />
      </div>
    )
  }

  const getHandle = () => document.querySelector('.top-left .resize-handle')!
  const getLibrary = () => document.querySelector('#library')!
  const getBox = () => document.querySelector<HTMLElement>('.frame-corners')!
  const at = (clientX: number, clientY: number) => ({
    ...{ clientX, clientY, pointerId: 1, isPrimary: true, buttons: 1 },
  })

  beforeEach(() => {
    pressLibrary.mockClear()
    // The frame's centre is at 500, 500, so it spans 100 to 900 by 200 to 800.
    stubElementSize(1000, 1000)
    render(<Stage />)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  describe('from a corner', () => {
    beforeEach(() => {
      fireEvent.pointerDown(getHandle(), at(100, 200))
      fireEvent.pointerMove(getHandle(), at(500, 500))
    })

    it('shows the smaller frame meanwhile, and takes it once let go', () => {
      expect(getBox().className).toContain('resizing')
      expect(getBox().style.width).toBe('400px')
      expect(shown.frame.width).toBe(4000)

      fireEvent.pointerUp(getHandle())

      expect(getBox().className).not.toContain('resizing')
      expect(shown.frame).toMatchObject({ centreX: 3000, centreY: 2250, width: 2000, height: 1500 })
      expect(shown.frame.tilt).toBe(0)
    })

    it('leaves the frame as it was when cancelled', () => {
      fireEvent.pointerCancel(getHandle())

      expect(getBox().style.width).toBe('800px')
      expect(shown.frame.width).toBe(4000)
    })

    it('ends with the first move anywhere without a button, when no release was told of', () => {
      fireEvent.pointerMove(document.body, { ...at(700, 700), buttons: 0 })

      expect(getBox().className).not.toContain('resizing')
      expect(shown.frame.width).toBe(2000)
    })

    it('ends with the next press, when no release was told of, and the one after drags', () => {
      fireEvent.pointerDown(getHandle(), at(100, 200))
      expect(getBox().className).not.toContain('resizing')
      expect(shown.frame.width).toBe(2000)

      fireEvent.pointerDown(getHandle(), at(100, 200))
      fireEvent.pointerMove(getHandle(), at(500, 500))
      fireEvent.pointerUp(getHandle())

      expect(shown.frame.width).toBe(1000)
    })

    it('changes nothing once the tool has closed', () => {
      cleanup()

      fireEvent.pointerUp(document.body)

      expect(shown.frame.width).toBe(4000)
    })
  })

  it.each([
    ['another button', { button: 2 }],
    ['Ctrl, which opens the menu on a Mac', { ctrlKey: true }],
    ['a second finger', { isPrimary: false }],
  ])('does not start with %s', (_, fields) => {
    fireEvent.pointerDown(getHandle(), { ...at(100, 200), ...fields })
    fireEvent.pointerMove(getHandle(), at(500, 500))

    expect(getBox().style.width).toBe('800px')
  })

  describe('from outside the frame', () => {
    it('tilts by as much as the pointer turns around the centre', () => {
      const radians = (10 * Math.PI) / 180
      const turned = at(500 + 450 * Math.cos(radians), 500 + 450 * Math.sin(radians))

      fireEvent.pointerDown(getLibrary(), at(950, 500))
      fireEvent.pointerMove(getLibrary(), turned)
      fireEvent.pointerUp(getLibrary())

      expect(shown.frame.tilt).toBe(10)
    })

    it('turns the shorter way across the left of the centre', () => {
      fireEvent.pointerDown(getLibrary(), at(50, 510))
      fireEvent.pointerMove(getLibrary(), at(50, 490))

      expect(shown.frame.tilt).toBeCloseTo(2.5)
    })

    it('goes back to the first tilt when cancelled', () => {
      fireEvent.pointerDown(getLibrary(), at(500, 900))
      fireEvent.pointerMove(getLibrary(), at(450, 900))

      fireEvent.pointerCancel(getLibrary())

      expect(shown.frame.tilt).toBe(0)
    })

    it('keeps the browser from dragging the image itself', () => {
      // Each returns false once prevented.
      expect(fireEvent.mouseDown(getLibrary(), at(950, 500))).toBe(false)
      expect(fireEvent.dragStart(getLibrary())).toBe(false)
    })

    it('keeps the press from the library, which would move the photo', () => {
      fireEvent.mouseDown(getLibrary(), at(950, 500))
      fireEvent.touchStart(getLibrary(), { touches: [at(500, 150)] })

      expect(pressLibrary).not.toHaveBeenCalled()
    })
  })

  it('leaves a press inside the frame to the library', () => {
    fireEvent.pointerDown(getLibrary(), at(850, 500))
    fireEvent.mouseDown(getLibrary(), at(850, 500))
    fireEvent.touchStart(getLibrary(), { touches: [at(850, 500)] })
    fireEvent.pointerMove(getLibrary(), at(850, 600))

    expect(pressLibrary).toHaveBeenCalledTimes(2)
    expect(shown.frame.tilt).toBe(0)
  })
})
