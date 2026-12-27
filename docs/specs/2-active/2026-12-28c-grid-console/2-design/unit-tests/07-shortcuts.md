---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Shortcuts

## Shortcut.findAction and useShortcuts

Test file: src/page/hooks/shortcuts/tests/use-shortcuts.test.tsx, moved. Its present cases stay, with a list for the record.

```text
the list = the view's shortcuts, then ?
open: ? or Escape closes, any other listed key is stopped and does nothing
closed: ? opens, any other listed key acts
```

```text
? is pressed
  opens the pane, and closes it when pressed again
the pane is open
  closes on Escape, without the view's own Escape
  does nothing for a listed key, and stops the page scrolling on it
  leaves Enter to a button in the pane
  still does nothing for a key held with Cmd
the list returned
  holds the view's shortcuts and ? itself
```

## KeyNames.describe

Test file: src/page/hooks/shortcuts/tests/key-names.test.ts (new)

```text
p
  reads "P"
the four arrows
  reads "← → ↑ ↓"
Shift and an arrow
  reads "Shift+←"
a space
  reads "Space"
+ and =
  reads "+" alone
```

## CullShortcuts.build and ZoomShortcuts.build

Test files: cull-shortcuts.test.ts, moved to src/page/hooks/shortcuts/tests, and compare-actions.test.ts for the zoom. The same cases, finding each action with Shortcut.findAction.

## ShortcutsPane

Test file: src/page/views/tests/shortcuts-pane.test.tsx (new)

```text
closed: nothing
open: a modal dialog, one row for each shortcut, and a button that closes it
```

```text
closed
  draws nothing
open
  lists each shortcut's keys and label
  closes from its button
  closes when the browser closes the dialog by itself
```

## useBlurOnClick

Test file: src/page/hooks/tests/use-blur-on-click.test.tsx (new)

```text
click with a detail above 0, inside a button: that button gives up the focus
```

```text
a button clicked with the mouse
  no longer has the focus, after its own handler has run
a button pressed with a key
  keeps the focus
a field clicked
  keeps the focus
unmounted
  leaves the focus alone
```
