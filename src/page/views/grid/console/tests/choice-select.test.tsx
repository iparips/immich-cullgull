import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChoiceSelect } from '../choice-select'

describe('ChoiceSelect', () => {
  const onChoose = vi.fn()
  const getSelect = () => screen.getByLabelText('Shape')
  const choose = (value: string) => fireEvent.change(getSelect(), { target: { value } })

  beforeEach(() => {
    vi.clearAllMocks()
    const choices = ['round', 'flat'].map((value) => ({ value, label: value }))
    render(<ChoiceSelect label="Shape" value="round" {...{ choices, onChoose }} />)
    getSelect().focus()
  })

  afterEach(cleanup)

  it('passes on what the mouse chooses, and gives up the focus', () => {
    fireEvent.pointerDown(getSelect())
    choose('flat')

    expect(onChoose.mock.calls).toEqual([['flat']])
    expect(document.activeElement).not.toBe(getSelect())
  })

  it('keeps the focus when a key chooses, though the mouse opened it before', () => {
    fireEvent.pointerDown(getSelect())
    fireEvent.keyDown(getSelect(), { key: 'ArrowDown' })
    choose('flat')

    expect(onChoose.mock.calls).toEqual([['flat']])
    expect(document.activeElement).toBe(getSelect())
  })
})
