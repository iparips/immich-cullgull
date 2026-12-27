---
created: 2026-12-28
updated: 2026-12-28
---

# Sort the controls into a console, and show the grid by month

## Motivation

It was hard to tell which buttons only mark photos and which delete them. One button deleted all but the picks, then jumped to the next group, so the user lost their place in the album.

## Outline

- Controls sit in sections named View, Plan, Act and Undo: in a console beside the grid, and in a top menu over open photos.
- "Delete the unpicked", "Delete the culled" and "Archive" are separate buttons. Each does only what it says.
- Archiving happens at once in every view, with no mark first. Undo steps back through every delete and archive, the latest first.
- Closing a group returns to its place in the grid. "Next group" still opens the next one.
- The grid can show a heading for each month, and can list only the picked or only the culled photos.
- Enter opens the selected photos, or else a group. F now makes an open photo a favourite in Immich, and picks it.
- ? lists the shortcuts of each view.
- The branch also carries spec documents that main does not have yet, those for weekly picks from screenshots among them.

## Test plan

- `bun run verify` passes, with 778 tests.
- Headless Chrome, with made-up photos and a stand-in server: returning to the grid, month headings in 40,000 photos, Enter after a click, a refused favourite, and archiving and undoing from all three views.
- Archiving at once and undoing in steps were added after the build review, so no review covers them.
- Still to do by hand against a real Immich: the checks in the spec's 3-acceptance-criteria.md.
