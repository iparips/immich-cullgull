/** One line of the shortcuts pane, and what each of its keys does. */
export class Shortcut {
  constructor(
    readonly label: string,
    /** Keyed by the key's name, such as 'p' or 'Shift+D'. */
    readonly actions: Readonly<Record<string, () => void>>,
  ) {}

  /** Null when no shortcut has the key. */
  static findAction(shortcuts: readonly Shortcut[], keyName: string): (() => void) | null {
    const shortcut = shortcuts.find(({ actions }) => Object.hasOwn(actions, keyName))
    return shortcut?.actions[keyName] ?? null
  }
}
