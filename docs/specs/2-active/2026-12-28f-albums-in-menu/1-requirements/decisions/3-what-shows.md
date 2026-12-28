---
created: 2026-12-28
updated: 2026-12-28
---

# What The Card And The Menu Show

## D1: Does the menu list the album that is open? [resolved 2026-12-28]

### Decision

Option 1. The user chose it from the two options.

### Problem

Every photo in the grid is in the album that is open, which "Also in" leaves out.

Scenario: the user has "Holiday" open and right-clicks a photo that does not belong in it.

### Option 1: List It

"Holiday" is ticked in the menu. Unticking it takes the photo out, and it leaves the grid.

Pros
- A wrong photo can be taken out of the album being looked at.

Cons
- One click can make photos leave the grid.

### Option 2: List Only The Others

"Holiday" is not in the menu, and the photo stays in the grid.

Pros
- Nothing in the menu changes the grid.

Cons
- Taking the photo out of "Holiday" has to be done in Immich.

### Recommendation

Option 1: the open album is the one the user is sorting.

## D2: What does the menu show for an album that holds only some of the selected photos? [resolved 2026-12-28]

### Decision

Option 1. The user chose it from the three options.

### Problem

The menu acts on every selected photo, and they may be in different albums.

Scenario: five photos are selected, and three of them are in "Beach".

### Option 1: The Album With A Count

The menu lists "Beach, 3 of 5". Unticking it takes those three out. "Beach" is also among the albums to add to, for the other two.

Pros
- Nothing about the selection is hidden.

Cons
- One album can be in the menu twice.

### Option 2: Only Albums That Hold All Of Them

"Beach" is not among the ticked albums.

Pros
- A tick always means every photo.

Cons
- The user cannot see that three are in "Beach".

### Option 3: No Ticked Albums For A Selection

The menu shows ticked albums for one photo alone.

Pros
- The least to build.

Cons
- Forty photos have to be taken out one at a time.

### Recommendation

Option 1: it is the only one that shows where the selected photos are.

## D3: What happens when a photo's albums do not fit on its card? [resolved 2026-12-28]

### Decision

Option 1. The user: cut the list off, as right-clicking the card shows the rest. Option 2 was recommended, before the menu was to show every album.

### Problem

Every card in the grid is 304 pixels high, whatever it holds, and scrolling relies on that.

Scenario: a photo is in eight other albums, and its card has room for about three lines.

### Option 1: Cut The List Off

The card shows the first few albums. Right-clicking it lists all eight.

Pros
- The grid stays even, and scrolling does not change.

Cons
- The user has to open the menu to see the rest.

### Option 2: Let The Row Grow

The card shows all eight, and every card in its row is as tall.

Pros
- Every name is always in sight.

Cons
- Scrolling has to be worked out anew, and rows move when the names arrive.
