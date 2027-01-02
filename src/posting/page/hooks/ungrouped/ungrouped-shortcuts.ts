import { Shortcut } from '../../../../shared/keyboard'

interface GridActions {
  select: () => void
  lookCloser: () => void
  clear: () => void
  group: () => void
  undo: () => void
}

interface LargeActions {
  /** By one photo of the grid. */
  move: (step: -1 | 1) => void
  close: () => void
}

/**
 * Builds the keys of Ungrouped, but for the arrows over the grid.
 *
 * Externals:
 * - Cullgull's server: writes
 */
export class UngroupedShortcuts {
  static buildForGrid(actions: GridActions): readonly Shortcut[] {
    return [
      new Shortcut('Select', { ' ': actions.select }),
      new Shortcut('Look closer', { Enter: actions.lookCloser }),
      new Shortcut('Group the selected', { g: actions.group }),
      new Shortcut('Undo the latest grouping', { z: actions.undo }),
      new Shortcut('Clear the selection', { Escape: actions.clear }),
    ]
  }

  static buildForLarge(actions: LargeActions): readonly Shortcut[] {
    return [
      new Shortcut('Show the photo before or after', {
        ArrowLeft: () => actions.move(-1),
        ArrowRight: () => actions.move(1),
      }),
      new Shortcut('Back to the grid', { Escape: actions.close, Enter: actions.close }),
    ]
  }
}
