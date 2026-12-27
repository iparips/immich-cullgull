---
created: 2026-12-27
updated: 2026-12-28
---

# Decisions: Keep a long grid fast

## D1: How does the grid bring in more photos? [resolved 2026-12-28]

### Decision

Option 1. The user went with the recommendation.

### Problem

A timeline of tens of thousands of photos draws them all within about 9 seconds of opening. By then, picking a photo takes 0.34 s. Any album of many thousands has the same trouble.

Scenario: the user opens the timeline, drags the scrollbar to photos from years ago, and presses "Group by time".

### Option 1: Draw Only The Photos Near The Screen

The page reads the whole list, as it does now, but draws only what is on screen and a little beyond. Photos scrolled past are taken away again. The user drags straight to those years, and groups the whole timeline.

Pros
- The grid is as quick at the end as at the start.
- The scrollbar shows the true length.

Cons
- Every row needs a predictable height, so a long list of album names under a photo is cut short.
- The browser's own find only reaches photos near the screen.

### Option 2: Add More At The Bottom While Scrolling

The usual infinite scroll. The page reads the whole list, and draws the next few hundred photos when the user nears the bottom. The scrollbar only reaches what is drawn, so the user scrolls through everything newer first. Grouping still covers the whole timeline.

Pros
- The smallest change, and cells keep their varied heights.

Cons
- It slows down again as the user scrolls, since nothing is taken away.
- Going back to a photo far down draws everything above it first.

### Option 3: Read From Immich A Page At A Time

Immich can return photos in pages of up to 1,000, newest first. The page reads the next one as the user scrolls. "Group by time" then covers only the photos read so far.

Pros
- The first photos arrive sooner, by about half a second on this library.

Cons
- Groups, "Delete the culled" and the count of all photos would cover only part of the timeline, or need a second way to get the rest.
- On its own it does not fix the slowdown, which comes from drawing.

### Recommendation

Option 1: it feels like infinite scroll, and is the only one that stays quick however far the user goes.

## Assumptions

- Hovering is enough to read a long list of album names, since no view would then print it in full. If it is not, the photo's own view needs a taller line for them.
- It applies to every album, not only the timeline, since they share one grid. If albums should stay as they are, the grid needs two ways to draw.
- The numbers come from made-up photos with tiny thumbnails. If real thumbnails are what feels slow, loading them needs work of its own.
