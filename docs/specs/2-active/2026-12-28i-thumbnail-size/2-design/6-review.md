---
created: 2026-12-28
updated: 2026-12-28
---

# Review: Thumbnail Size Design

## Design Review

2026-12-28. The reviewer said not ready, with six findings that needed no user decision. Ready now that all six are fixed.

### Des-1: A shrinking grid could lose its place [fixed]

The design said GridScroller needed no change. A scratch test with the focus off screen shrank the cells from 624 to 304 pixels, and the photo held ended up wholly above the window.

Fixed: 5-how-it-works.md scales the offset of a photo partly above the window, and the test plan has a GridScroller entry.

### Des-2: The crop spec would take the slider's arrow keys [fixed]

2026-12-28h-crop-and-straighten makes useShortcuts act on keys pressed in a slider. The arrows would then move the grid's focus instead.

Fixed: SizeSlider keeps its arrow keys from the window, so either spec can be built first.

### Des-3: The preview could be dragged [fixed]

The thumbnail turns dragging off so that a slightly moving press still clicks. The design did not say so for the preview on top of it.

Fixed: 5-how-it-works.md says it, with a test.

### Des-4: The wireframe left out controls of each cell [fixed]

The Pick and Cull buttons, the copy symbol and the outline of the selected photo were missing.

Fixed: all are drawn.

### Des-5: The design file was too long, with no table of contents [fixed]

It had 123 lines and eight sections.

Fixed: how it works moved to a file of its own, and the design has a table of contents.

### Des-6: New types were not marked, nor the system named [fixed]

Only the sequence diagram marked them.

Fixed: the design opens by naming the system, and new types are marked where first described.
