import { useEffect, useState } from 'react'

type CopyState = 'ready' | 'copied' | 'failed'

const OUTCOME_SHOWN_MS = 1500

/** Copies text to the clipboard, and says for a moment whether that worked. */
export function useCopy(text: string) {
  const [state, setState] = useState<CopyState>('ready')

  useEffect(() => {
    if (state === 'ready') return
    const timer = setTimeout(() => setState('ready'), OUTCOME_SHOWN_MS)
    return () => clearTimeout(timer)
  }, [state])

  /** Whether it worked. */
  const copy = (): Promise<boolean> =>
    navigator.clipboard.writeText(text).then(
      () => {
        setState('copied')
        return true
      },
      () => {
        setState('failed')
        return false
      },
    )
  return { state, copy }
}
