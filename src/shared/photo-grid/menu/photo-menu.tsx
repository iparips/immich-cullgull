import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import type { PhotoMenuTarget } from './photo-menu-target'
import { useModal } from './use-modal'

interface PhotoMenuProps {
  /** Names the photos it acts on, as its heading and for screen readers. */
  heading: string
  /** Where it opens. */
  target: Pick<PhotoMenuTarget, 'x' | 'y'>
  onClose: () => void
  /** What the page offers to do with the photos. */
  children: ReactNode
}

/** A menu that opens where the photo was right-clicked. Escape or a press outside closes it. */
export function PhotoMenu({ heading, target, onClose, children }: PhotoMenuProps) {
  const dialogRef = useModal()
  const { x, y } = target
  // Its content fills the dialog, so only a press outside has the dialog itself as its target.
  const closeOnPressOutside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose()
  }
  return (
    <dialog
      ref={dialogRef}
      className="photo-menu"
      aria-label={heading}
      style={{ '--pointer-x': `${x}px`, '--pointer-y': `${y}px` } as CSSProperties}
      onClose={onClose}
      onMouseDown={closeOnPressOutside}
    >
      <div className="photo-menu-content">
        <h2>{heading}</h2>
        {children}
      </div>
    </dialog>
  )
}
