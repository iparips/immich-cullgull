---
created: 2027-01-02
updated: 2027-01-02
---

# Decisions: Ungrouped

No decision is open. [D12](../1-requirements/3-decisions.md) is with the requirements.

## D13: May the Ungrouped page differ from the agreed wireframe in two places? [resolved 2027-01-02]

### Decision

Option 1. Taken by default, so the user can still change it.

### Problem

The project's wireframe has no "Refresh" under Ungrouped, and its large photo leaves the header in sight.

Scenario: the user adds ten photos to the album in Immich, then opens Ungrouped. They look closer at one from far down the grid, where the header has scrolled away.

### Option 1: Add "Refresh", And Cover The Header

"Refresh" sits at the end of the toolbar. The large photo fills the window, over the grid.

Pros
- New photos show without going to Groups first.
- The grid stays where it was, since it is never taken away.

Cons
- One more button, and no way to another page from the large photo.

### Option 2: Follow The Wireframe

Pros
- It is what the user agreed to.

Cons
- New photos need a visit to Groups.
- The grid has to be taken away and put back at its place.

### Recommendation

Option 1: both follow from how the page is used, and either is a small change later.

## D14: Are photos selected again after "Undo"? [resolved 2027-01-02]

### Decision

Option 1. Taken by default during the build, so the user can still change it.

### Problem

Photos that are grouped leave the grid. "Undo" brings them back, and the page either remembers that they were selected or not.

Scenario: the user groups ten photos under a misspelt title, and presses Z to start again.

### Option 1: They Come Back Selected

Pros
- The user presses G again at once, without selecting the ten photos anew.

Cons
- A user who meant to leave them loose has to press Escape.

### Option 2: They Come Back Unselected

Pros
- The grid after "Undo" has nothing selected by surprise.

Cons
- The same photos have to be found and selected again.

### Recommendation

Option 1: the shared grid already works so, and most undone groupings are made again. A selection made in between replaces the old one.

## Assumptions

- One search per tag after each grouping is quick enough. With 200 tags, four searches at a time and 30 milliseconds each, it takes about 1.5 seconds. If it is slow, AlbumImporter.importAfter (Posting, new) can search only the tags it changed. The acceptance criteria try this in a large album.
- The list of loose photos can go to the page whole. A photo takes about 400 bytes, so 5,000 of them make 2 megabytes, over a local connection.
- Immich answers a change to a few hundred photos within the 255 seconds that the server waits. If not, the change counts as one that stopped half-way.
- Only one person uses the page. In two tabs, the server checks each change against the last read, and each tab shows what it was last told.
