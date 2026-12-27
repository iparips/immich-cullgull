---
created: 2026-12-28
updated: 2026-12-28
---

# What The Grid's Keys, Clicks And Buttons Do

## GridArrangement

```text
setFilter, setYear, toggleByMonth
  [y] each changes one field alone
toggleUnpicked()
  [y] unpicked -> all
  [y] all, or picked -> unpicked
```

- grid-arrangement.test.ts: six cases

Gaps: none.

## GridOpener

```text
viewPhotos()
  [y] some selected -> all of them
  [y] none selected -> the focused photo
  [y] an empty album -> nothing
openWithEnter()
  [y] some selected, or no groups -> GridOpener.viewPhotos
  [y] none selected -> the selected group, or the one after the focus
compareGroup()
  [y] no group, or photos are moving -> nothing
  [y] a group -> selects it, and passes its photos on
```

- grid-viewing.test.tsx: opens every selected photo with Enter, making no group
- grid-viewing.test.tsx: opens the selected group when no photo is selected
- grid-viewing.test.tsx: opens the group after the focused photo when no group is selected
- grid-viewing.test.tsx: opens the focused photo when there are no groups
- album-grid.test.tsx: does nothing with Enter while photos are being trashed

Gaps: none.

## SelectionActions

```text
pick(), cull(), unpick()
  [y] a selected photo without that mark, or with it for unpick -> changed
  [y] any other selected photo -> left alone
hasUnpicked(), hasUnculled(), hasPicked()
  [y] none to change -> the button is disabled
group()
  [y] groups the selected, and clears the selection
```

- plan-selected-section.test.tsx: six cases
- album-grid.test.tsx: groups the photos selected with Space and by click

Gaps: none.

## GridActions

```text
handleClick(photoId, action, isShifted)
  [y] pick, cull, group, Shift, or none of them -> a case for each
handleDoubleClick(photoId, action)
  [y] on a button -> nothing
  [y] elsewhere -> opens that photo alone
buildShortcuts(focusedId)
  [y] no focus -> no key that needs a photo
  [y] a focus -> marks it, or all when several are selected
```

- album-grid.test.tsx and grid-viewing.test.tsx: a case for each key and click, F doing nothing among them

Gaps: none.

## useAlbumGrid

```text
findInitialId(ports, photoIds)
  [y] a place to return to -> GridPlace.findFocus
  [y] a photo viewed alone -> that one, or the next listed
  [y] neither -> the selected group's first photo
  [n] no photo listed from the one viewed on -> its own ID, so the focus starts at the first
buildScreens, before a view opens
  [y] measures the grid's place, and passes it to onLeave
  [n] no list on the page -> skips it
```

- grid-drawing.test.tsx: shows the place, and leaves the focus there
- grid-viewing.test.tsx: starts at the next unpicked photo when the one last viewed was picked
- grid-viewing.test.tsx: tells onLeave where the grid is before a view opens

Gaps
- The two branches marked [n]. The second cannot happen.

## useSelectedGroupStart

```text
useSelectedGroupStart(session)
  [y] nothing changed -> the same photo as before
  [y] the user selected another group -> its first photo
  [y] a move or a closed group selected it -> the same photo as before
```

- closing-a-group.test.tsx: stays at the group when it was left before its delete finished. The review added this one
- grid-drawing.test.tsx: goes to the first photo of another group that "Auto group" selects

Gaps: none.
