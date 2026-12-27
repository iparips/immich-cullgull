import type { MouseEvent } from 'react'
import { useCopy } from '../hooks/use-copy'

const SYMBOLS = { ready: '⧉', copied: '✓', failed: '✗' }
const LABELS = { ready: 'Copy file name', copied: 'Copied', failed: 'Could not copy' }

/** Keeps its clicks from the list around it, which would select or open the photo. */
export function CopyNameButton({ fileName }: { fileName: string }) {
  const { state, copy } = useCopy(fileName)
  const handleClick = (event: MouseEvent) => {
    event.stopPropagation()
    void copy()
  }
  return (
    <button
      className="copy-name"
      aria-label={LABELS[state]}
      title={LABELS[state]}
      onClick={handleClick}
      onDoubleClick={(event) => event.stopPropagation()}
    >
      {SYMBOLS[state]}
    </button>
  )
}
