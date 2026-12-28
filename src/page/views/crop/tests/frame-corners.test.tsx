import { cleanup, fireEvent, render } from '@testing-library/react'
import { useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCropStart } from '../../../../testUtils/a-crop-start'
import { stubElementSize } from '../../../../testUtils/fake-layout'
import { CropDraft } from '../../../hooks/crop/crop-draft'
import { FrameCorners } from '../frame-corners'

describe('FrameCorners', () => {
  const start = aCropStart()
  let shown: CropDraft

  function Stage() {
    const areaRef = useRef<HTMLDivElement>(null)
    const [draft, setDraft] = useState(() => CropDraft.open(start))
    shown = draft
    return (
      <div ref={areaRef}>
        <FrameCorners
          {...{ start, draft, areaRef }}
          frameSize={{ width: 800, height: 600 }}
          onChange={setDraft}
        />
      </div>
    )
  }

  const getHandle = (corner: string, kind: string) =>
    document.querySelector(`.${corner} .${kind}-handle`)!
  const getBox = () => document.querySelector<HTMLElement>('.frame-corners')!
  const at = (clientX: number, clientY: number) => ({ clientX, clientY, pointerId: 1 })

  beforeEach(() => {
    // The frame's centre is at 500, 500.
    stubElementSize(1000, 1000)
    render(<Stage />)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('shows the smaller frame while a corner is dragged, and takes it once let go', () => {
    const handle = getHandle('top-left', 'resize')

    fireEvent.pointerDown(handle, at(100, 200))
    fireEvent.pointerMove(handle, at(500, 500))

    expect(getBox().className).toContain('resizing')
    expect(getBox().style.width).toBe('400px')
    expect(shown.frame.width).toBe(4000)

    fireEvent.pointerUp(handle)

    expect(getBox().className).not.toContain('resizing')
    expect(shown.frame).toMatchObject({ centreX: 3000, centreY: 2250, width: 2000, height: 1500 })
  })

  it('leaves the frame as it was when a drag is cancelled', () => {
    const handle = getHandle('top-left', 'resize')
    fireEvent.pointerDown(handle, at(100, 200))
    fireEvent.pointerMove(handle, at(500, 500))

    fireEvent.pointerCancel(handle)

    expect(getBox().style.width).toBe('800px')
    expect(shown.frame.width).toBe(4000)
  })

  it('tilts by as much as the pointer turns around the centre', () => {
    const handle = getHandle('top-right', 'tilt')
    const radians = (10 * Math.PI) / 180

    fireEvent.pointerDown(handle, at(900, 500))
    fireEvent.pointerMove(handle, at(500 + 400 * Math.cos(radians), 500 + 400 * Math.sin(radians)))
    fireEvent.pointerUp(handle)

    expect(shown.frame.tilt).toBe(10)
  })

  it('turns the shorter way across the left of the centre', () => {
    const handle = getHandle('bottom-left', 'tilt')

    fireEvent.pointerDown(handle, at(100, 510))
    fireEvent.pointerMove(handle, at(100, 490))

    expect(shown.frame.tilt).toBeCloseTo(2.9)
  })

  it('goes back to the first tilt when a drag is cancelled', () => {
    const handle = getHandle('top-right', 'tilt')
    fireEvent.pointerDown(handle, at(900, 500))
    fireEvent.pointerMove(handle, at(900, 550))

    fireEvent.pointerCancel(handle)

    expect(shown.frame.tilt).toBe(0)
  })

  it('takes neither another button nor a move without a press', () => {
    const handle = getHandle('top-left', 'resize')

    fireEvent.pointerDown(handle, { ...at(100, 200), button: 2 })
    fireEvent.pointerMove(handle, at(500, 500))
    fireEvent.pointerUp(handle)

    expect(getBox().style.width).toBe('800px')
    expect(shown.frame.width).toBe(4000)
  })
})
