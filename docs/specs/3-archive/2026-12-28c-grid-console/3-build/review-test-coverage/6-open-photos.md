---
created: 2026-12-28
updated: 2026-12-28
---

# Photos Open Alone Or Side By Side

## useScreen

```text
showPhotos(photoIds)
  [y] one -> fills the window
  [y] several -> side by side, without a group
showGroup(groupIds)
  [y] side by side, as a group
buildComparison
  [y] none of the opened group's photos are in the selected group -> closes
  [y] none of the compared photos are left -> closes
onClose, once a delete finishes
  [y] the same photos are open -> shows the grid
  [y] others were opened since -> leaves them open
returnPlace
  [y] after comparing -> the grid's place
  [y] after one photo -> null, and the grid starts at that photo
```

- closing-a-group.test.tsx: thirteen cases, from the first group to one far down a long album
- closing-a-group.test.tsx: shows the grid after deleting the unpicked, with the pick still there. The review added this one
- album-view.test.tsx: returns to the grid at the photo last seen alone

Gaps: none.

## GroupComparison

```text
openNext()
  [y] photos are moving -> nothing
  [y] a group follows -> passes its photos on, then moves on
  [y] none follows -> moves on
leave()
  [y] moves on, and passes nothing on
```

- group-comparison.test.ts: four cases
- compare-view.test.tsx: takes the focused photo out of the group with U, and with its button

Gaps: none.

## SelectionComparison

```text
trashUnpicked()
  [y] all moved -> onClose
  [y] some were kept -> stays open
leave(), openNext()
  [y] nothing, and no group is marked looked at
```

- compare-selection.test.tsx: six cases

Gaps: none.

## CompareActions

```text
buildShortcuts(focusedId)
  [y] no photo in view -> no key that needs one
  [y] a group -> N as well
  [y] no group -> no N
moveActions
  [y] the unpicked, the culled and the marked among its own photos
bringBackCulled()
  [y] takes the cull off the photos here alone
```

- compare-view.test.tsx: a case for each key and its button
- compare-actions.test.ts: eight cases on zooming and moving

Gaps: none.

## PhotoActions

```text
buildShortcuts()
  [y] in a group -> Enter opens it
  [y] in none -> Enter does nothing
toggleMark(mark), toggleFavourite()
  [y] each from its key and its button
viewGroup()
  [y] photos are moving -> nothing
```

- photo-view.test.tsx: 24 cases

Gaps: none.

## MoveActionFactory And MoveAction

```text
build each button
  [y] some photos -> their number is in the label
  [y] none -> no number, and blocked
  [y] the unpicked with no pick -> blocked, saying so
MoveAction.run()
  [y] blocked -> nothing
  [y] not blocked -> moves
MoveAction.findBlockerToShow(actions)
  [y] a blocked button with photos -> its reason
  [y] none -> null
```

- move-action-factory.test.ts: twelve cases

Gaps: none.
