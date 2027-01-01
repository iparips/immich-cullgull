import type { KeyboardEvent, ReactNode } from 'react'

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
}

interface PhotoHandleProps {
  position: number
  isDisabled: boolean
  onGrab: () => void
  /** By one place, from the keyboard. */
  onStep: (step: number) => void
}

/** What a photo is dragged by, or moved by with the arrow keys. */
export function PhotoHandle({ position, isDisabled, onGrab, onStep }: PhotoHandleProps): ReactNode {
  const handleKey = (event: KeyboardEvent) => {
    const step = STEPS[event.key]
    if (step === undefined) return
    event.preventDefault()
    onStep(step)
  }
  return (
    <button
      className="handle"
      aria-label={`Move photo ${position}`}
      title="Drag, or press an arrow key"
      disabled={isDisabled}
      onPointerDown={onGrab}
      onKeyDown={handleKey}
    >
      ⠿
    </button>
  )
}
