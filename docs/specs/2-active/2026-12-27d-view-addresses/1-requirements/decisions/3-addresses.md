---
created: 2026-12-27
updated: 2026-12-28
---

# Decisions: What an address holds

## D13: Do a group and selected photos share an address? [resolved 2026-12-28]

### Decision

Option 2. The user asked whether a group needs an address of its own, since both open the same page, and agreed to this.

### Problem

Photos selected in the grid and a group both open the side-by-side view. A group is saved in the browser and can be finished. A selection is a one-off choice that nothing saves.

Scenario: the user opens a group, bookmarks it, then opens the bookmark in a new tab.

### Option 1: One Address For Both

The user sees the album's grid, since the address does not say which photos to show.

Pros
- One address for one page.

Cons
- "Next group" has to find its group some other way.

### Option 2: One Path, With The Group's ID At The End

The user sees the group. A selection has the address /album/ALBUM/compare, and a group /album/ALBUM/compare/GROUP.

Pros
- The addresses show that both are the same page.

Cons
- Two forms of one address to read and write.

### Recommendation

Option 2: a group's address has to name the group, or it cannot be bookmarked.

## D3: Does an address name a photo by its number or its Immich ID? [resolved 2026-12-27]

### Decision

Option 1, the Immich ID. The user: it is more stable.

### Problem

The user's example was album/photo/1. A photo's number is its place in the album, and that changes when an earlier photo is deleted.

Scenario: the user bookmarks the fifth photo, deletes the first two, then opens the bookmark.

### Option 1: The Immich ID

The bookmark opens the same photo. The address ends in something like photo/3f2a9c1e-7b44-4d0a-9e55-0c1d2e3f4a5b.

Pros
- An address always means one photo.

Cons
- It is long, and says nothing to a person reading it.

### Option 2: The Number

The bookmark opens a different photo, the one that was seventh. The address ends in photo/5.

Pros
- Short, and shows how far through the album the user is.

Cons
- Going back or forward after a delete can open the wrong photo.

### Recommendation

Option 1: photos are deleted here all the time, so numbers would keep pointing at the wrong one. The view already says "5 of 200".

## D5: Is "Show unpicked" part of the address? [resolved 2026-12-27]

### Decision

Option 1, part of the address. The user: it is a filter on the grid.

D7 changes one detail of that option: turning the filter on or off adds a step, so going back undoes it.

### Problem

"Show unpicked" filters the grid to the photos not picked, and the button becomes "Show all". A reload shows every photo again.

Scenario: the user presses "Show unpicked", then reloads the page.

### Option 1: Part Of The Address

The user still sees only the unpicked photos. Going back after pressing the button does not undo the filter: the address changes without adding a step.

Pros
- The filter survives a reload, and can be bookmarked.

Cons
- Every address inside the album has to carry it.

### Option 2: Not Part Of The Address

The user sees every photo, and presses the button again.

Pros
- Shorter addresses.

Cons
- A reload quietly shows more photos than before.

### Recommendation

Option 1: it costs only a few lines, and a reload then shows what was there before.
