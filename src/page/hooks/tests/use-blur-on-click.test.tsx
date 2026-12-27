import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBlurOnClick } from '../use-blur-on-click'

const MOUSE = { detail: 1 }
const KEY = { detail: 0 }

describe('useBlurOnClick', () => {
  const onPress = vi.fn()
  const getButton = () => screen.getByText('Press').closest('button') as HTMLButtonElement
  const isFocused = (element: HTMLElement) => document.activeElement === element

  function Page() {
    useBlurOnClick()
    return (
      <>
        <input aria-label="gap" />
        <button onClick={onPress}>
          <span>Press</span>
        </button>
        <button onClick={(event) => event.stopPropagation()}>Copy</button>
      </>
    )
  }

  beforeEach(() => {
    vi.clearAllMocks()
    render(<Page />)
  })

  afterEach(cleanup)

  it('takes the focus from a button clicked with the mouse, which still acts', () => {
    const button = getButton()
    button.focus()

    fireEvent.click(screen.getByText('Press'), MOUSE)

    expect(onPress).toHaveBeenCalledOnce()
    expect(isFocused(button)).toBe(false)
  })

  it('takes the focus from a button that keeps its clicks to itself', () => {
    const button = screen.getByText('Copy')
    button.focus()

    fireEvent.click(button, MOUSE)

    expect(isFocused(button)).toBe(false)
  })

  it('leaves the focus on a button pressed with a key', () => {
    const button = getButton()
    button.focus()

    fireEvent.click(button, KEY)

    expect(isFocused(button)).toBe(true)
  })

  it('leaves the focus on a field that is clicked', () => {
    const field = screen.getByLabelText('gap')
    field.focus()

    fireEvent.click(field, MOUSE)

    expect(isFocused(field)).toBe(true)
  })

  it('leaves the focus alone once unmounted', () => {
    cleanup()
    const button = document.body.appendChild(document.createElement('button'))
    button.focus()

    fireEvent.click(button, MOUSE)

    expect(isFocused(button)).toBe(true)
    button.remove()
  })
})
