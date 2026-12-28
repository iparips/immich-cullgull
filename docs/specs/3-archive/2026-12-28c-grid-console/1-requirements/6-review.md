---
created: 2026-12-28
updated: 2026-12-28
---

# Review

## Requirements Review

2026-12-28. The reviewer's verdict: not ready. The stage is ready now that the findings are settled.

### Req-1: Controls the console must hold are left out [fixed]

View, Compare, "Compare group", "Archive the marked" and the counts are in the toolbar today, and In Scope named none of them.

Fixed: 4-album-grid.md lists them, and says that each photo keeps its own buttons.

### Req-2: Undo goes from the one-photo view without saying so [fixed]

The header shows the undo button in every view today, and an assumption called it an addition. The reviewer marked this for the user, who had already said that a single photo gets only planning actions.

Fixed: 5-viewing-photos.md names the removal.

### Req-3: The one-photo menu contradicts itself [fixed]

The text gave both views three sections, and the table gave one photo only Plan.

Fixed: the table alone says which sections each view has.

### Req-4: The console's place is an assumption that would cost rework [rejected]

The reviewer wanted a decision on a side panel or a top bar. The user asked for a "top RHS console", was told on 2026-12-28 that this means a panel down the right side costing a column of photos, and did not object.

Rejected: not parked, but the side panel moved from the assumptions into 4-album-grid.md.

### Req-5: Selected photos do not all stay selected [fixed]

usePhotoSelection (page hooks) drops a photo that the filter hides.

Fixed: the assumption names the exception.

### Req-6: The view addresses reference misses a conflict [fixed]

That spec returns to the photo last viewed, not to the scroll position. The next-group rule is in its test plan, not in the linked file.

Fixed: the brief names the conflict, and the test plan has its own link.

### Req-7: Plan does not cover taking a photo out [fixed]

The table put Ungroup and Take out under Plan, which was defined as marking only.

Fixed: the definition includes them.

### Req-8: The request is not quoted [fixed]

A reader could not trace the month headings, the shortcuts pane or the filter to anyone asking.

Fixed: motivation lists what the user asked for, and the merged spec is linked.

### Req-9: A file the work must touch is missing [fixed]

src/page/views/album-view.tsx holds the undo button and the link to other albums.

Fixed: it is in the references.

### Req-10: The README change is under-described [fixed]

Four README sections besides the shortcut table name buttons that change.

Fixed: they are listed.

### Req-11: Style breaches [fixed]

Some bullets ran past two sentences, and two class names lacked their system.

Fixed: the bullets were split where they held two points, and the names completed.
