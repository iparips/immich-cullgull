---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Archive photos, and cull the whole timeline

Six decisions, all settled. The code does not yet follow D2, D3, D4 or D6.

- [2-timeline-photos.md](2-timeline-photos.md) - D1: which photos the new button opens. D5: how photos are deleted there
- [3-archiving.md](3-archiving.md) - D6: marks are saved as tags, and what they are called. D2: how archiving works when comparing, and in the grid
- [4-finishing-a-group.md](4-finishing-a-group.md) - D4: what the button that finishes a group does, with and without a pick. D3: photos already archived are not shown

## Assumptions

- The user renames the tag "cull" to "to-be-deleted" once, in Immich. If they do not, photos culled earlier show no mark, and "Delete the culled" leaves them alone.
- The buttons keep the words Cull and Culled, and only the tags change. If the words should change as well, so do the README and every button.
- Viewing one photo works as comparing does: Archive marks the photo, and nothing is archived yet. If it should archive at once there, the same button would do two things.
- The undo covers only the last action, so archiving after a delete replaces "Undo delete". If both should be undoable, the page has to keep a list of actions.
- An undo in the grid lasts until the page reloads or another album opens, as "Undo delete" does. If it should last longer, it has to be saved.
- Photos archived from the grid leave it at once, and undo brings them back, since archived photos are not shown. If they should stay until a reload, the grid needs a label for them.
- The list of albums shows Immich's own photo counts, which include archived photos. If the count should match the grid, each album has to be searched for its archived photos.
- A photo archived in Immich after the page read the album is spared by a delete, as one picked since is. If it should go, the server skips that check.
- A photo marked for archiving stays in the compare view, unlike a culled one. If it should leave, it needs a way back like "Bring back the culled".
- Photos left without a mark in a finished group count as looked at, so "Group by time" does not offer them again. If it should, finishing without a pick must not mark them.
- The button acts only on the photos being compared. Culls elsewhere wait for "Delete the culled" in the grid.
- Photos compared by selecting them, with no group, get the same button. Nothing counts as looked at afterwards, as today.
- The filter and the sort order reset when the page reloads, which "Choose another album" does too. If they should last, the browser has to keep them.
- Photos a partner shares into the timeline are not catered for. They show here but Immich refuses to delete them, so they must be left out.
- The page copes with a very large timeline, which it reads and lists before a year is chosen. If it is too slow, the year has to be chosen first, and only that year read.
- Each photo of a stack shows on its own here, though Immich's /photos page shows a stack as one. If a stack should show as one, the others have to be left out.
- A photo belongs to the year it was taken in by the browser's time zone. If the camera's own time zone should decide, photos taken around New Year abroad move to the other year.
- The chosen year and the order reset when the page reloads or another album opens. If they should last, they belong in the page's address.
- "Compare group" can open a group from another year, when it was made before the year was chosen. If that confuses, choosing a year has to hide the other groups.
- Immich's archive and search calls work as its published v4.0.1 source says, though neither has run against a real Immich. If they differ, archiving or opening the timeline fails with a message.
