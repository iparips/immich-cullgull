import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { GestureCounter } from '../gesture-counter'

describe('GestureCounter', () => {
  let counter: GestureCounter
  let stop: () => void
  const send = (event: Event) => {
    window.dispatchEvent(event)
    return counter.gestureId
  }
  const turnWheel = (timeStamp: number) =>
    send(Object.defineProperty(new Event('wheel'), 'timeStamp', { value: timeStamp }))

  beforeEach(() => {
    counter = new GestureCounter()
    stop = counter.listen()
  })

  afterEach(() => stop())

  it.each(['pointerdown', 'gesturestart', 'keydown'])('counts each %s', (type) => {
    expect([send(new Event(type)), send(new Event(type))]).toEqual([1, 2])
  })

  it('does not count the repeats of a held key', () => {
    send(new KeyboardEvent('keydown'))

    expect(send(new KeyboardEvent('keydown', { repeat: true }))).toBe(1)
  })

  it('counts the wheel again only once it has rested', () => {
    expect([1000, 1400, 1800, 2300].map(turnWheel)).toEqual([1, 1, 1, 2])
  })

  it('counts the wheel again after a press', () => {
    turnWheel(1000)
    send(new Event('pointerdown'))

    expect(turnWheel(1100)).toBe(3)
  })

  it('counts nothing once stopped', () => {
    stop()

    expect(send(new Event('pointerdown'))).toBe(0)
  })
})
