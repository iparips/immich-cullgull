---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- The page running against a real Immich, with its trash turned on
- A test album of spare photos, taken over several months, with runs taken seconds apart
- An API key with every permission the README lists

### The kinds of action are clear at a glance

```gherkin
Given someone who has not used the page, looking at the album grid
When  they are asked which buttons only mark photos and which delete or archive them
Then  they sort every button correctly without pressing one
```

### Month headings stay quick in a long album

```gherkin
Given the timeline of a large library, grouped by month
When  the user drags the scrollbar far down, then moves between photos with the arrow keys
Then  the photos and headings there show without a noticeable wait
```

### Narrowing down to the best photo

```gherkin
Given a group of eight photos side by side, with none marked
When  the user culls three, picks one of the rest and presses "Delete the unpicked"
Then  Immich's trash holds the other seven, and the picked photo is still in the album
```

### Closing a group on screen returns to the same place

```gherkin
Given a group far down a long album, opened while its photos are on screen
When  the user presses "Delete the unpicked"
Then  the grid shows the same part of the album as before, without a visible jump
```

### Closing a later group shows that group

```gherkin
Given a group opened from the grid, then "Next group" pressed until a group far down the album shows
When  the user presses "Back to the grid"
Then  the grid shows the photos of the group just closed, not the first group and not the top
```

### Undo brings back what was deleted

```gherkin
Given a group whose unpicked photos were just deleted
When  the user presses the undo button in the console
Then  the photos are back in the album in Immich, with their marks
```

### Undo steps back through a delete and an archive

```gherkin
Given five photos just deleted, then two others archived with Shift+A
When  the user presses the undo button twice
Then  the two archived photos come back first, then the five deleted ones, in the album and in Immich
```

### A better photo becomes the favourite

```gherkin
Given a group side by side, where one photo is a favourite and the user likes another better
When  the user makes the other a favourite, then takes the favourite off the first
Then  Immich shows only the other as a favourite, and both photos are still picked here
```
