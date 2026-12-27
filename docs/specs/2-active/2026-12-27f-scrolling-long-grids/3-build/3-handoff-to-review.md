---
created: 2026-12-28
updated: 2026-12-28
---

# Handoff To Review

2026-12-28. The build started from commit 707ae0f, and `bun run verify` passed on both commits.

- AlbumCell also stops loading a thumbnail when its cell goes. Without it, the photos at the end of a long drag took 50 s to show in headless Chrome, against 0.4 s with it. D2 in 2-design/6-decisions.md records the choice, and the design and test plan now include it.
- grid-scroller.test.ts has one case the test plan lacked: nothing changed, and the focus is close to the edge. The plan now lists it. Without it, no test failed when the early return in GridScroller.getScrollToHeld was taken out.

Findings cleared:
- max-lines-per-function, useDrawnPhotos (src/page/hooks/grid/drawing/use-drawn-photos.ts): split the effect and its listeners into useEveryChange

Seen in headless Chrome, and left as it is: in a real scroll gesture at 20,000px a second, one frame of 185 had an empty run of 74px. The run was made straight after other heavy checks. Run alone at 5,000 and 20,000px a second, before the thumbnail change, the gesture showed no gap.
