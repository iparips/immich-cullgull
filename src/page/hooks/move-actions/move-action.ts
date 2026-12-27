interface MoveButton {
  label: string
  /** How many photos it would move. */
  count: number
  isDelete: boolean
}

/** A button that takes photos out of the album, and why it may not be pressed. */
export class MoveAction {
  constructor(
    readonly button: MoveButton,
    /** Null when it may be pressed. */
    readonly blocker: string | null,
    private readonly moveFn: () => void,
  ) {}

  /** The first blocker among those with photos to move, or null. */
  static findBlockerToShow(actions: readonly MoveAction[]): string | null {
    return actions.find(({ button, blocker }) => button.count > 0 && blocker)?.blocker ?? null
  }

  /** Does nothing while blocked. */
  run(): void {
    if (this.blocker === null) this.moveFn()
  }
}
