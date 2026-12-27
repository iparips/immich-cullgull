interface MoveButtonProps {
  label: string
  /** Null when it may be pressed. */
  blocker: string | null
  isDelete: boolean
  onMove: () => void
}

/** Moves photos at one press, or says beside it why it may not. */
export function MoveButton({ label, blocker, isDelete, onMove }: MoveButtonProps) {
  return (
    <>
      <button
        className={isDelete ? 'delete' : undefined}
        disabled={blocker !== null}
        onClick={onMove}
      >
        {label}
      </button>
      {blocker && <span className="blocker">{blocker}</span>}
    </>
  )
}
