import {
  Shortcut,
  type ShortcutsPaneState,
  useBlurOnClick,
  useShortcuts,
} from '../../../shared/keyboard'

interface GroupActions {
  /** Null when there is nothing to take out, or it has to wait. */
  takeOutFn: (() => void) | null
  /** Null when there is nothing to undo. */
  undoFn: (() => void) | null
  clear: () => void
}

/** The keys of a group's page. */
export function useGroupShortcuts(actions: GroupActions): ShortcutsPaneState {
  useBlurOnClick()
  return useShortcuts([
    new Shortcut('Take the selected out of the group', { u: () => actions.takeOutFn?.() }),
    new Shortcut('Undo the latest grouping', { z: () => actions.undoFn?.() }),
    new Shortcut('Clear the selection', { Escape: actions.clear }),
  ])
}
