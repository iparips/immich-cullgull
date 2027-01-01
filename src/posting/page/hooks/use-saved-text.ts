import { useEffect, useState } from 'react'
import { type SaveState, TextSaver } from './text-saver'

export interface SavedText {
  save: (text: string) => void
  /** Saves at once what is still waiting, as on leaving the box. */
  flush: () => void
  state: SaveState
}

/** Keeps the first saveFn it is given, so its component is keyed by what it saves. */
export function useSavedText(saveFn: (text: string) => Promise<void>): SavedText {
  const [state, setState] = useState<SaveState>({ kind: 'untouched' })
  const [saver] = useState(() => new TextSaver(saveFn, setState))
  useEffect(() => {
    const flush = () => saver.flush()
    const flushWhenHidden = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    document.addEventListener('visibilitychange', flushWhenHidden)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', flushWhenHidden)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [saver])
  return { save: (text) => saver.save(text), flush: () => saver.flush(), state }
}
