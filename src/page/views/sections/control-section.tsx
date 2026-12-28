import type { ReactNode } from 'react'

interface ControlSectionProps {
  kind: 'Metadata' | 'View' | 'Frame' | 'Tilt' | 'Plan' | 'Commit' | 'Undo'
  children: ReactNode
}

/** Buttons of one kind under its name. styles.css reads data-kind to tell the kinds apart. */
export function ControlSection({ kind, children }: ControlSectionProps) {
  return (
    <section className="control-section" data-kind={kind} aria-label={kind}>
      <h2>{kind}</h2>
      {children}
    </section>
  )
}
