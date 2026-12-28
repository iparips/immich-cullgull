import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ThumbnailSize } from '../../../../hooks/grid/thumbnails/thumbnail-size'
import { SizeSlider } from '../size-slider'

const renderSlider = () => {
  const changeSize = vi.fn()
  render(<SizeSlider size={new ThumbnailSize(320)} changeSize={changeSize} />)
  return { changeSize, slider: screen.getByLabelText<HTMLInputElement>('Thumbnail size') }
}

describe('SizeSlider', () => {
  afterEach(cleanup)

  it('shows the size it is given', () => {
    expect(renderSlider().slider.value).toBe('320')
  })

  it('runs from the smallest size to the largest, a step at a time', () => {
    const { min, max, step } = renderSlider().slider

    expect({ min, max, step }).toEqual({ min: '160', max: '480', step: '16' })
  })

  it('passes on the size it is moved to', () => {
    const { slider, changeSize } = renderSlider()

    fireEvent.change(slider, { target: { value: '400' } })

    expect(changeSize.mock.calls).toEqual([[new ThumbnailSize(400)]])
  })

  it('gives up the focus when the mouse is released anywhere in the window', () => {
    const { slider } = renderSlider()
    slider.focus()

    fireEvent.pointerDown(slider)
    expect(document.activeElement).toBe(slider)
    fireEvent.pointerUp(document.body)

    expect(document.activeElement).toBe(document.body)
  })

  it('keeps the focus when moved with the keyboard', () => {
    const { slider } = renderSlider()
    slider.focus()

    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    fireEvent.change(slider, { target: { value: '336' } })

    expect(document.activeElement).toBe(slider)
  })

  it('keeps its arrow keys from the window, and passes on other keys', () => {
    const { slider } = renderSlider()
    const keys: string[] = []
    const listen = ({ key }: KeyboardEvent) => keys.push(key)
    window.addEventListener('keydown', listen)

    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    fireEvent.keyDown(slider, { key: 'p' })
    window.removeEventListener('keydown', listen)

    expect(keys).toEqual(['p'])
  })
})
