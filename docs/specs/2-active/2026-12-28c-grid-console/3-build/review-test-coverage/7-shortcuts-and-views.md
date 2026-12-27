---
created: 2026-12-28
updated: 2026-12-28
---

# Shortcuts, The Focus On Buttons, And Components

## useShortcuts

```text
on a key
  [y] not listed, typed in a field, or held with Cmd, Ctrl or Alt -> nothing
  [y] held down -> repeats only arrows and zooming
  [y] Space or Enter on a button -> left to the button
  the pane is closed
    [y] runs the shortcut, or opens the pane on ?
  the pane is open
    [y] ? or Escape -> closes it
    [y] any other -> nothing, and the page does not scroll
  [n] the event has no element as its target -> counts as the page
```

- use-shortcuts.test.tsx: 17 cases

Gaps
- No test sends a key to the window itself. A browser sends keys to an element.

## KeyNames.describe And CullShortcuts.build

```text
describe(shortcut)
  [y] arrows, Space, letters, Shift, named keys, = and digits
build(session, photoIds, labels)
  [y] X -> only those not culled
  [y] U -> only those culled
```

- key-names.test.ts: seven cases
- cull-shortcuts.test.ts: two cases

Gaps: none.

## usePhotoList

```text
  [y] initialId is listed -> starts there
  [y] startId changes later -> takes the focus
  [y] startId becomes null -> leaves the focus
  [y] up and down -> findInNextRowFn, or a count of the first row
  [n] no list on the page -> the same photo
```

- use-photo-list.test.ts: five cases
- compare-view.test.tsx: moves a whole row with the up and down arrows, counting the first

Gaps
- The missing list cannot happen, since both views always draw it.

## useBlurOnClick

```text
on a click
  [y] a button, by mouse -> loses the focus, and still acts
  [y] a button that stops its click -> loses the focus too
  [y] a button, by key -> keeps it
  [y] a field -> keeps it
```

- use-blur-on-click.test.tsx: five cases. The review added the one on a button that stops its click

Gaps: none.

## Components

```text
AlbumView
  [y] the albums link and the message, in each view
  [y] the undo button in the grid and side by side, never in the header
GridConsole
  [y] the timeline -> no button for the unpicked
  [y] a year -> only the unpicked keep to it
OpenButtons
  [y] "(Enter)" is on the button that Enter presses
ActSection
  [y] says once why photos may not move
PhotoCells
  [y] a heading before each month's first photo, and only near the window
PhotoTile
  [y] with and without its own buttons
ShortcutsPane
  [y] closed, open, and closed by the browser
CompareToolbar
  [y] no photo in view -> its mark buttons are disabled
  [n] one is pressed all the same -> nothing
```

- album-view.test.tsx, grid-console.test.tsx, grid-viewing.test.tsx, grid-months.test.tsx, photo-tile.test.tsx, shortcuts-pane.test.tsx and compare-view.test.tsx

Gaps
- CompareToolbar's last branch cannot happen, since a disabled button takes no click.
