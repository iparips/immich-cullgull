import type { KeyboardEvent, ReactNode } from 'react'

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
}

interface DragHandleProps {
  /** What it moves, for screen readers. */
  label: string
  isDisabled: boolean
  onGrab: () => void
  /** By one place, from the keyboard. */
  onStep: (step: number) => void
}

/** What a photo or a group is dragged by, or moved by with the arrow keys. */
export function DragHandle({ label, isDisabled, onGrab, onStep }: DragHandleProps): ReactNode {
  const handleKey = (event: KeyboardEvent) => {
    const step = STEPS[event.key]
    if (step === undefined) return
    event.preventDefault()
    onStep(step)
  }
  return (
    <button
      className="handle"
      aria-label={label}
      title="Drag, or press an arrow key"
      disabled={isDisabled}
      onPointerDown={onGrab}
      onKeyDown={handleKey}
    >
      ⠿
    </button>
  )
}
