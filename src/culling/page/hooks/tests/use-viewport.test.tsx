import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useLayoutEffect, useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FullSizeLoader } from '../../../compare'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { stubElementSize, stubResizeObserver } from '../../../testUtils/fake-layout'
import { useViewport, type ViewportControls } from '../use-viewport'

// Each photo is as wide as its 400 by 300 stage, so its long edge is drawn 400 pixels long.
const photos = [aPhoto({ id: 'a' }), aPhoto({ id: 'b' })]
const WHOLE = 'translate(0px, 0px) scale(0.2)'

describe('useViewport', () => {
  let loader: FullSizeLoader
  let controls: ViewportControls
  let resizeEverything: () => void
  let rendered: ReturnType<typeof render>
  let handleCommit: () => void

  function Area({ shown = photos }) {
    const ref = useRef<HTMLDivElement>(null)
    controls = useViewport(ref, shown, loader)
    useLayoutEffect(() => handleCommit())
    return (
      <div ref={ref} data-testid="area">
        {shown.map(({ id }) => (
          <div className="stage" key={id}>
            <img alt={id} />
          </div>
        ))}
      </div>
    )
  }

  const nextFrame = () =>
    act(() => new Promise<void>((resolveFn) => requestAnimationFrame(() => resolveFn())))
  const getImages = () => [...document.querySelectorAll('img')]
  const getTransforms = () => getImages().map(({ style }) => style.transform)
  const getArea = () => rendered.getByTestId('area')
  const wheelOver = (element: Element, fields: Partial<WheelEvent>) => {
    const event = new WheelEvent('wheel', { bubbles: true, cancelable: true })
    Object.entries({ clientX: 200, clientY: 150, ...fields }).forEach(([name, value]) =>
      Object.defineProperty(event, name, { value }),
    )
    element.dispatchEvent(event)
  }

  beforeEach(async () => {
    vi.stubGlobal('devicePixelRatio', 1)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(2000)
    stubElementSize(400, 300)
    resizeEverything = stubResizeObserver()
    handleCommit = () => {}
    loader = new FullSizeLoader(
      { downloadFn: vi.fn(), decodeFn: vi.fn(), onChange: vi.fn() },
      1_000,
    )
    rendered = render(<Area />)
    await nextFrame()
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('shows every photo whole to begin with', () => {
    expect(getTransforms()).toEqual([WHOLE, WHOLE])
  })

  it('lays out the photos left when the area resizes as soon as one has gone', async () => {
    handleCommit = () => resizeEverything()

    rendered.rerender(<Area shown={[photos[1]]} />)
    await nextFrame()

    expect(getTransforms()).toEqual([WHOLE])
  })

  describe('zooming with the wheel', () => {
    it('gives every photo the new zoom in the same frame, around the pointer', async () => {
      wheelOver(getImages()[0], { deltaY: -500 * Math.LN2, clientX: 400, clientY: 150 })
      await nextFrame()

      const transforms = getTransforms()
      expect(transforms[0]).toBe(transforms[1])
      const [x, y, scale] = (transforms[0].match(/-?[\d.]+/g) ?? []).map(Number)
      // Twice the size, with the photo's right edge still at the stage's right edge.
      expect([x, y, scale]).toEqual([
        expect.closeTo(-400),
        expect.closeTo(-150),
        expect.closeTo(0.4),
      ])
    })

    it('zooms faster for a pinch, whose steps are smaller', async () => {
      wheelOver(getImages()[0], { deltaY: -100 * Math.LN2, ctrlKey: true })
      await nextFrame()

      expect(getTransforms()[0]).toContain('scale(0.4')
    })

    it('zooms around the centre when the pointer is between photos', async () => {
      wheelOver(getArea(), { deltaY: -500 * Math.LN2 })
      await nextFrame()

      expect(getTransforms()[0]).toContain('scale(0.4')
    })

    it('writes once for several events in one frame', async () => {
      const requestFrame = vi.spyOn(window, 'requestAnimationFrame')

      wheelOver(getImages()[0], { deltaY: -10 })
      wheelOver(getImages()[0], { deltaY: -10 })

      expect(requestFrame).toHaveBeenCalledOnce()
      await nextFrame()
    })
  })

  describe('dragging', () => {
    beforeEach(() => {
      const captured = new Set<number>()
      Object.assign(getArea(), {
        setPointerCapture: (id: number) => captured.add(id),
        hasPointerCapture: (id: number) => captured.has(id),
      })
    })

    const drag = async (from: Element, moves: [number, number][], button = 0) => {
      fireEvent.pointerDown(from, { button, clientX: 100, clientY: 100, pointerId: 1 })
      moves.forEach(([clientX, clientY]) =>
        fireEvent.pointerMove(from, { clientX, clientY, pointerId: 1, buttons: 1 }),
      )
      await nextFrame()
    }

    it('moves every photo by the same distance', async () => {
      await drag(getImages()[0], [
        [130, 90],
        [131, 90],
      ])

      const moved = 'translate(31px, -10px) scale(0.2)'
      expect(getTransforms()).toEqual([moved, moved])
    })

    it.each(['pointerUp', 'pointerCancel'] as const)('stops at %s', async (end) => {
      fireEvent.pointerDown(getImages()[0], { button: 0, clientX: 100, clientY: 100 })
      fireEvent[end](getImages()[0])
      fireEvent.pointerMove(getImages()[0], { clientX: 200, clientY: 200, buttons: 1 })
      await nextFrame()

      expect(getTransforms()).toEqual([WHOLE, WHOLE])
    })

    it('stops when the button was let go outside the area', async () => {
      fireEvent.pointerDown(getImages()[0], { button: 0, clientX: 100, clientY: 100 })
      fireEvent.pointerMove(getImages()[0], { clientX: 200, clientY: 200, buttons: 0 })
      await nextFrame()

      expect(getTransforms()).toEqual([WHOLE, WHOLE])
    })

    it('leaves a press that barely moves to be a click', async () => {
      await drag(getImages()[0], [[101, 101]])

      expect(getTransforms()).toEqual([WHOLE, WHOLE])
    })

    it('ignores the other buttons, and presses between photos', async () => {
      await drag(getImages()[0], [[200, 200]], 2)
      await drag(getArea(), [[200, 200]])

      expect(getTransforms()).toEqual([WHOLE, WHOLE])
    })
  })

  it('shows every photo whole again on reset', async () => {
    controls.zoomBy(3)
    controls.reset()
    await nextFrame()

    expect(getTransforms()).toEqual([WHOLE, WHOLE])
  })

  it('places the photos again when the area changes size', async () => {
    stubElementSize(800, 600)
    resizeEverything()
    await nextFrame()

    expect(getTransforms()[0]).toBe('translate(0px, 0px) scale(0.4)')
  })

  it('paints again when a preview loads, since only then is its width known', async () => {
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(1000)
    fireEvent.load(getImages()[0])
    await nextFrame()

    expect(getTransforms()[0]).toBe('translate(0px, 0px) scale(0.4)')
  })

  it('does nothing when no photo is shown', async () => {
    rendered.rerender(<Area shown={[]} />)

    controls.zoomBy(2)
    controls.moveBy(10, 10)
    await nextFrame()

    expect(getImages()).toEqual([])
  })

  it('paints nothing once the view has closed', () => {
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame')
    controls.zoomBy(2)

    rendered.unmount()

    expect(cancelFrame).toHaveBeenCalledOnce()
  })
})
