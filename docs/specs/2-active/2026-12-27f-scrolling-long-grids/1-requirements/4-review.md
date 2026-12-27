---
created: 2026-12-28
updated: 2026-12-28
---

# Review Notes

## Requirements Review

2026-12-28. The reviewer's verdict was not ready. Eight findings are fixed and one is rejected, so the stage is now ready.

### Req-1: No view prints every album name [fixed]

The requirements said a photo's own view shows them all. Its album line is one row of 20px, cut short, with the full list on hover.

Fixed: the grid does the same, and the assumptions say so.

### Req-2: Same height was settled only for album names [fixed]

A long file name and a second line of labels also make a cell taller, by 23px to 34px in headless Chrome.

Fixed: labels and buttons are never cut, and the file name keeps to one line.

### Req-3: The range check repeated a unit test [fixed]

use-photo-selection.test.ts asserts whole ranges already.

Fixed: the check covered scrolling away and back instead. The design has a unit test for that too, so the check is gone.

### Req-4: Three checks asserted two things [fixed]

The acceptance criteria format asks for one behaviour in each.

Fixed: one is split, and the others are trimmed.

### Req-5: The speed target had no baseline for selecting [fixed]

It pointed at a table with no row for it.

Fixed: the target is now 0.1 s for each action, whatever the table holds.

### Req-6: "Delete the unpicked" was left out [fixed]

The scope named only the buttons that act on marked photos.

Fixed: it names every button that deletes or archives many photos at once.

### Req-7: The stylesheet was not in the references [fixed]

It sets the heights and how many photos fit in a row.

Fixed: added.

### Req-8: The request and the timings cannot be checked from the repo [rejected]

The motivation now says what the user asked for. The timings came from a throwaway script, and the design does not rest on them.

### Req-9: One bullet ran to three sentences [fixed]

Fixed: split in two.
