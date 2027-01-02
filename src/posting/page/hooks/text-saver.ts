export type SaveState =
  { kind: 'untouched' | 'waiting' | 'saved' } | { kind: 'failed'; reason: string }

const PAUSE_MS = 500

/**
 * Saves one text half a second after its last change, or at once when told to.
 *
 * Externals:
 * - Cullgull's server: writes
 */
export class TextSaver {
  /** Null when nothing typed is left to send. */
  private unsent: string | null = null
  private timer: ReturnType<typeof setTimeout> | undefined
  private changeCount = 0

  constructor(
    private readonly saveFn: (text: string) => Promise<void>,
    private readonly onStateChange: (state: SaveState) => void,
  ) {}

  save(text: string): void {
    this.unsent = text
    this.changeCount += 1
    this.onStateChange({ kind: 'waiting' })
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.flush(), PAUSE_MS)
  }

  flush(): void {
    clearTimeout(this.timer)
    if (this.unsent === null) return
    const text = this.unsent
    const change = this.changeCount
    this.unsent = null
    this.saveFn(text).then(
      () => this.report(change, { kind: 'saved' }),
      (error: Error) => this.keepUnsaved(change, text, error.message),
    )
  }

  /** Leaving the box or the page then tries again. */
  private keepUnsaved(change: number, text: string, reason: string): void {
    if (change === this.changeCount) this.unsent = text
    this.report(change, { kind: 'failed', reason })
  }

  /** Says nothing of an older text, since a newer one is still on its way. */
  private report(change: number, state: SaveState): void {
    if (change === this.changeCount) this.onStateChange(state)
  }
}
