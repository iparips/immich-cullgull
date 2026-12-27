import type { ReactNode } from 'react'
import type { PhotoMark, ToggledMark } from '../../../wire/models/photo-mark'
import { ControlSection } from './control-section'

/** styles.css reads the action for the colour of a pressed button. */
const MARK_BUTTONS: readonly { mark: ToggledMark; action: string; label: string }[] = [
  { mark: 'picked', action: 'pick', label: 'Pick (P)' },
  { mark: 'culled', action: 'cull', label: 'Cull (X)' },
  { mark: 'to-archive', action: 'archive', label: 'Archive (Shift+A)' },
]

interface PhotoPlanSectionProps {
  /** Null when there is no photo to mark. */
  mark: PhotoMark | null
  onToggle: (mark: ToggledMark) => void
  isFavourite: boolean
  onToggleFavourite: () => void
  /** The button that takes the photo out, side by side. */
  children?: ReactNode
}

/** Marks one photo, and shows the mark it has. */
export function PhotoPlanSection(props: PhotoPlanSectionProps) {
  const { mark, onToggle, isFavourite, onToggleFavourite, children } = props
  return (
    <ControlSection kind="Plan">
      {MARK_BUTTONS.map((button) => (
        <button
          key={button.mark}
          data-action={button.action}
          aria-pressed={mark === button.mark}
          disabled={mark === null}
          onClick={() => onToggle(button.mark)}
        >
          {button.label}
        </button>
      ))}
      <button
        data-action="favourite"
        aria-pressed={isFavourite}
        disabled={mark === null}
        onClick={onToggleFavourite}
      >
        Favourite (F)
      </button>
      {children}
    </ControlSection>
  )
}
