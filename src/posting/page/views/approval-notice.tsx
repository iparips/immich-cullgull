import type { ReactNode } from 'react'
import type { QueueActions } from '../hooks/queueing/use-queue'

/** The latest approval and the way back, at the foot of the window, over every page. */
export function ApprovalNotice({ queue }: { queue: QueueActions }): ReactNode {
  const { approval, isChanging } = queue
  if (approval === null) return null
  const { text, undo, close } = approval
  return (
    <div className="foot-notice">
      <div>
        <p role="status">{text}</p>
      </div>
      <button disabled={isChanging} onClick={undo}>
        Undo
      </button>
      <button onClick={close}>Close</button>
    </div>
  )
}
