---
created: 2026-12-27
updated: 2026-12-27
---

# Review Notes

## Requirements Review

2026-12-27. The reviewer's verdict was not ready. Eight findings are fixed and two are parked, as D7 and D8. The user has settled both, so the stage is ready for design.

### Req-1: What "Back to the grid" does to the browser's steps is not stated [parked]

The scope said the buttons keep working as they do. If "Back to the grid" adds a step, going back can also undo "Show unpicked", which D5 rules out.

Parked: D7 in [5-leaving-a-view.md](decisions/5-leaving-a-view.md).

### Req-2: An assumption narrows the user's answer on retracing [parked]

D4 covers "Next group" as well as photos. The user chose to retrace every photo, and an assumption left groups out.

Parked: D8 in [5-leaving-a-view.md](decisions/5-leaving-a-view.md). The assumption is removed.

### Req-3: A group emptied by hand would be kept for good [fixed]

A group stays after its last photo is ungrouped, and "Delete group" needs a photo to select.

Fixed: such a group goes when its last photo is ungrouped.

### Req-4: Nothing said when a kept comparison goes [fixed]

A group goes once finished, but a comparison of selected photos has no such moment.

Fixed: a comparison lasts as long as its step in the tab's history. In a new tab its address opens the grid.

### Req-5: D4 counted the photos wrongly [fixed]

Thirty presses of the right arrow reach the 31st photo, so going back once shows the 30th, not the 29th.

Fixed: D4 says the 30th of the 31.

### Req-6: "Nearest view that exists" was undefined [fixed]

Fixed: a deleted photo or a missing group opens the album's grid, and a missing album opens the list of albums.

### Req-7: The references missed files the change touches [fixed]

Fixed: src/page/views/album-view.tsx, src/culling/cull-state.ts and src/page/index.html are added. The last matters because dist/index.html loads "./index-....js", which breaks at a longer address.

### Req-8: Some acceptance checks can be unit tests [fixed]

The test environment supports browser history and local storage.

Fixed: the check on finished groups is removed, and the first check covers only leaving the page.

### Req-9: Bullets over two sentences [fixed]

Fixed: they are split or shortened.

### Req-10: Two decisions had lost their recommendation [fixed]

Fixed: D2 and D6 have theirs back.
