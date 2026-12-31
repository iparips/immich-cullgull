import { useEffect, useState } from 'react'
import type { ChangeDraftFn } from '../crop-actions'
import type { CropDraft } from '../crop-draft'
import { DraftHistory } from './draft-history'
import { GestureCounter } from './gesture-counter'

/** The draft as changed since it was opened. Null, and not to be changed, until then. */
export function useDraftHistory(opened: CropDraft | null) {
  const [history, setHistory] = useState<DraftHistory | null>(null)
  const [gestureCounter] = useState(() => new GestureCounter())
  useEffect(() => gestureCounter.listen(), [gestureCounter])

  return {
    draft: history?.draft ?? opened,
    change: (changeDraftFn: ChangeDraftFn) => {
      // Read now, since React may run the update after the next gesture has begun.
      const { gestureId } = gestureCounter
      setHistory(
        (last) => opened && (last ?? DraftHistory.open(opened)).change(changeDraftFn, gestureId),
      )
    },
    undo: () => setHistory((last) => last?.undo() ?? null),
  }
}
