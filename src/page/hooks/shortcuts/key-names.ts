import type { Shortcut } from './shortcut'

const SIGNS: Readonly<Record<string, string>> = {
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ' ': 'Space',
}
const SHIFT = 'Shift+'

export class KeyNames {
  /** As the pane shows them, such as '← →' or 'Shift+D'. Leaves out =, which is + without Shift. */
  static describe({ actions }: Shortcut): string {
    const keys = Object.keys(actions).filter((key) => key !== '=')
    // An object lists a number before its other keys, so 0 would come before + and -.
    const [numbers, others] = [true, false].map((isWanted) =>
      keys.filter((key) => /^\d$/.test(key) === isWanted),
    )
    return [...others, ...numbers].map(KeyNames.describeKey).join(' ')
  }

  private static describeKey(this: void, key: string): string {
    const [prefix, name] = key.startsWith(SHIFT) ? [SHIFT, key.slice(SHIFT.length)] : ['', key]
    return prefix + (SIGNS[name] ?? (name.length === 1 ? name.toUpperCase() : name))
  }
}
