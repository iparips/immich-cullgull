---
created: 2026-12-28
updated: 2026-12-28
---

# Design Decisions: Keep A Long Grid Fast

No open decision. D1 is in [the requirements' decisions](../1-requirements/2-decisions.md).

## D2: What happens to thumbnails still loading when their photos are scrolled past? [resolved 2026-12-28]

### Decision

Option 2. Taken by default, during the build.

### Problem

The user drags the scrollbar through a timeline of 40,000 photos. The browser goes on loading the thumbnail of every photo passed, though its cell is gone, and loads only a few at a time.

Scenario: a drag passes 100 screens of photos in about two seconds, and each thumbnail takes 60 ms. The user waits for the photos where the drag ends.

### Option 1: Let Them Load

The photos at the end of the drag wait their turn. In headless Chrome they took 50 s to show.

Pros
- No code.

Cons
- The further the drag, the longer the wait.

### Option 2: Stop Each One When Its Cell Goes

AlbumCell takes the address off a picture as it leaves the page, which ends its load. The photos at the end of the drag showed in 0.4 s.

Pros
- The wait is the same however far the drag.

Cons
- A thumbnail stopped half-way loads from the start if the user scrolls back.

### Option 3: Draw Nothing Until The Drag Pauses

The user sees empty space during the drag, then the photos where it ends.

Pros
- Thumbnails passed are never asked for.

Cons
- Nothing shows during a drag, so the user cannot tell which photos they are passing.

### Recommendation

Option 2: it takes a few lines, and photos still show during the drag.

## Assumptions

- The space left under a photo with few labels is acceptable: about 70px, with fewer rows on screen. If it looks wasteful, the picture can grow into it, but would then move a little whenever a label wraps.
- Labels fit three lines in the browser the user culls with, as they do in Chrome on this Mac up to "Group 12345". In a wider font a fourth line would spill below the cell, not be cut, and CELL_HEIGHT would need to grow.
- Browsers other than Chrome also stop loading a picture that loses its address. If one does not, photos at the end of a long drag show late there.
- Browsers other than Chrome, the only one tried, scroll and measure alike. If one shows gaps while scrolling, PIXELS_BEYOND_SCREEN would need to grow.
