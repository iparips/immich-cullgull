---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: The Frame

## D3: Does the frame keep to set shapes, or can its edges be dragged freely? [resolved 2026-12-28]

### Decision

Option 1, the recommendation, taken by the user: set shapes, landscape or portrait.

### Problem

A crop frame can hold a fixed shape, such as 3:2, or let each edge be dragged anywhere. The choice decides which library fits.

Scenario: the user wants a portrait crop out of a landscape photo.

### Option 1: Set Shapes, Landscape Or Portrait

The user picks "Portrait" and "3:2". The frame stays still, and the user moves and zooms the photo behind it. The shapes are the photo's own, 1:1, 5:4, 4:3, 3:2 and 16:9.

Pros
- Photos keep standard shapes, which suits printing and albums.
- react-easy-crop does this, with the grid and the tilt, and is actively maintained.

Cons
- An odd shape, such as a wide panorama strip, is not possible.

### Option 2: Set Shapes And Free Edges

As above, and "Free" lets the user drag each edge and corner.

Pros
- Any crop is possible.

Cons
- It needs react-advanced-cropper, which calls itself a beta and last had a release in March 2025, or Cropper.js, which is not made for React.

### Recommendation

Option 1: it covers cropping to an orientation with the simpler library.
