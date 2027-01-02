interface MoveButton {
  label: string
  /** How many photos it would move. */
  count: number
  isDelete: boolean
}

/**
 * Runs a button that takes photos out of the album, unless it may not be pressed.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class MoveAction {
  constructor(
    readonly button: MoveButton,
    /** Null when it may be pressed. */
    readonly blocker: string | null,
    private readonly moveFn: () => void,
  ) {}

  /**
   * The first blocker among the deletes with photos to move, or null. Archiving only ever waits a
   * moment, and its button is always there, so its blockers would flicker.
   */
  static findBlockerToShow(actions: readonly MoveAction[]): string | null {
    return (
      actions.find(({ button, blocker }) => button.isDelete && button.count > 0 && blocker)
        ?.blocker ?? null
    )
  }

  /** Does nothing while blocked. */
  run(): void {
    if (this.blocker === null) this.moveFn()
  }
}
