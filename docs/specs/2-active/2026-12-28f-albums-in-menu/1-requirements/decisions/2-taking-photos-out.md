---
created: 2026-12-28
updated: 2026-12-28
---

# Taking Photos Out Of An Album

## D4: Should the page's undo button put back photos taken out of an album? [resolved 2026-12-28]

### Decision

Option 1. The user: yes, undo puts them back.

### Problem

The undo button in the grid takes back culls, deletes and archives, one at a time. It does not cover adding to an album.

Scenario: the user has "Holiday" open, right-clicks a photo and unticks "Holiday" by mistake. The photo leaves the grid, so it can no longer be right-clicked there.

### Option 1: Undo Covers It

The button reads "Undo removal of 1 (Z)". Pressing it puts the photo back in "Holiday", and in the grid with its marks.

Pros
- A slip costs one key press, as with a delete.

Cons
- More to build and test, and putting photos back needs the permission to add, albumAsset.create.
- Adding to an album still has no undo, so the two actions of one menu differ.

### Option 2: No Undo

The photo is out of "Holiday". To put it back, the user finds it in the timeline here, or in Immich, and adds it again.

Pros
- Less to build, and the same as adding today.

Cons
- With 40 photos taken out by mistake, the user has to find all 40 again.

### Recommendation

Option 1: a removal from the open album hides the very photos needed to reverse it.

## D5: Does unticking an album act at once, or only when confirmed? [resolved 2026-12-28]

### Decision

Option 1. The user: unticking acts at once.

### Problem

Choosing an album to add to acts at once and closes the menu. A tick can work the same way, or wait for a button.

Scenario: the user right-clicks a photo that is in "Beach", "Prints" and "Recipes", and wants it only in "Beach".

### Option 1: At Once, And The Menu Stays Open

The user unticks "Prints", then "Recipes". Each removal is sent as it is unticked. Ticking one again while the menu is open puts the photo back. Escape closes the menu.

Pros
- One click for each album, and a slip can be put right on the spot.

Cons
- A stray click takes photos out with no question asked.

### Option 2: Only After Pressing "Apply"

The user unticks both, then presses "Apply". Closing the menu any other way changes nothing.

Pros
- A stray click does nothing by itself.

Cons
- One more click every time, and a change is lost when the user forgets the button.

### Recommendation

Option 1: it matches how adding works, and ticking again or undoing puts a slip right.
