---
created: 2026-12-27
updated: 2026-12-28
---

# Give each view its own address

## Motivation

The culling page keeps one address, http://localhost:2285, whatever it shows. Pressing the browser's back button while looking at a photo leaves the page altogether, and any groups are lost. Reloading goes back to the list of albums, and loses the groups too.

The user asked for the back button to work, with an address for each view: the list of albums, an album's photos, one photo, a group, and so on.

## In Scope

- These views each have an address: the list of albums, an album's grid, one photo, a group, a comparison of selected photos, and the weekly picks read from screenshots.
- "All photos in the timeline" works like an album here, so its views have addresses and its groups are kept.
- The browser's back and forward buttons work as on any website. Every change of address adds a step, including "Back to the grid", "Next group" and each change of a filter, per D7 and D8.
- Going back retraces every photo the user stepped through, one at a time, per D4 in [the decisions](decisions/1-index.md). Chrome keeps 50 steps in a tab, so it retraces no more than 49.
- Going back from a group only leaves it: the group stays, and its photos do not count as looked at, per D1. "Next group" and the on-screen "Back to the grid" still finish a group.
- Groups are kept in the browser, so a reload, or closing the page, loses none of them, per D2.
- A kept group goes once the user has finished it, or has ungrouped its last photo. A photo deleted since is left out of its group.
- A "Delete group" button in the grid deletes the group that the selected photo belongs to, per D6. The button is disabled when no selected photo is in a group.
- Photos in a deleted group stay in the album, and do not count as looked at.
- A photo's address holds its Immich ID, so it opens the same photo after others are deleted, per D3.
- The filters are part of the address, so a reload keeps them: marks, year and orientation, per D5, D9 and D10. So is "Group by month" when it is not as the album starts, per D11.
- A group's address opens the same group for as long as it exists, even when finishing another changes its number.
- Moving between views of one album keeps its groups, its unsaved picks and what the undo button can take back. It does not read the album from Immich again.
- Going back to the grid shows the same place, as "Back to the grid" does: the photo last viewed, or else where the grid was, with the photos just compared in sight.
- Reloading an album's address, or opening it from a bookmark, opens that album. A photo's address opens that photo, and a group's opens that group.
- The address of a deleted photo, or of a group that is gone, opens the album's grid and says why. The address of an album that is gone opens the list of albums and says why.
- A comparison of selected photos shows again after a reload, or on going back or forward to it. Its address opens the grid in a new tab or from a bookmark, since the address does not hold the photos.
- Reloading the weekly picks, or going forward to them, opens the grid and says why, per D12. Nothing is sent to Mistral again.
- Archiving the photo on screen still shows the next one.
- The keyboard shortcuts and the buttons on the page do what they do now.

## References

### Task

- src/page/hooks/use-screen.ts - open first: it decides which view of an album shows, and would follow the address instead
- src/page/views/album-view.tsx - open when moving the filters into the address, since it holds them. It also tells one group from the next by how many are left, which fails once the user can leave a group unfinished
- src/page/hooks/grid/grid-arrangement.ts - open with it: the filters and "Group by month" in one value
- src/page/hooks/use-grid-place.ts - open when returning to the grid, since it holds where the grid was
- src/culling/cull-state.ts - open when keeping groups, since it holds them today
- src/page/views/app.tsx - open when giving the list of albums and the album their addresses, since it holds the chosen album. The list of albums is in album-picker.tsx beside it
- src/server/static-files.ts - open when serving the page at the new addresses. It answers 404 for them, as it only knows files
- src/page/index.html - open with it: the built page loads its script and styles by relative path, which breaks at an address with more than one part

### Architecture

- [2-design.md](../../../3-archive/2026-12-27c-album-culling-page/2-design/2-design.md) - open when checking what the page remembers, and where
- [Grid filters](../../../3-archive/2026-12-28g-grid-filters/1-requirements/1-requirements.md) - open when checking what each filter shows
- [5-changes-after-review.md](../../../3-archive/2026-12-27c-album-culling-page/3-build/5-changes-after-review.md) - open when that design disagrees with the code, since it lists what changed later
