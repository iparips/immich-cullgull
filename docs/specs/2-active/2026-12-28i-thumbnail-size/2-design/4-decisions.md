---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: Thumbnail Size Design

No decision is open. D1 and D2 were settled in the requirements.

## Assumptions

- 250 px is the shorter side of a thumbnail on the user's server, as Immich makes them by default. If it differs, the constant in ThumbnailSize changes.
- Loading previews from the second step on suits a high-density screen, where a thumbnail is already stretched. Many small cells then each load a preview. If that makes scrolling slow, the threshold in ThumbnailSize.getImageSize goes up, and photos at the first steps look softer.
- Steps of 16 px feel smooth enough while dragging. In Chrome on 2026-12-28, one step a frame through the whole range dropped no frame. If they do not, a smaller step is one constant, at the cost of more redraws.
- A window moved to a screen of another density picks up the right pictures at the grid's next redraw, not at once. If that shows, the grid must also listen for the change.
