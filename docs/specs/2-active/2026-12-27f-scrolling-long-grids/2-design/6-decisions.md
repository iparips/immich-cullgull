---
created: 2026-12-28
updated: 2026-12-28
---

# Design Decisions: Keep A Long Grid Fast

No open decision. D1, in [the requirements' decisions](../1-requirements/2-decisions.md), is the only one.

## Assumptions

- The space left under a photo with few labels is acceptable: about 70px, with fewer rows on screen. If it looks wasteful, the picture can grow into it, but would then move a little whenever a label wraps.
- Labels fit three lines in the browser the user culls with, as they do in Chrome on this Mac up to "Group 12345". In a wider font a fourth line would spill below the cell, not be cut, and CELL_HEIGHT would need to grow.
- Real thumbnails arrive about as fast as the made-up ones, at 60 ms each. If they are much slower, those passed in a drag hold up those at its end, and drawing would have to wait for the drag to pause.
- Browsers other than Chrome, the only one tried, scroll and measure alike. If one shows gaps while scrolling, PIXELS_BEYOND_SCREEN would need to grow.
