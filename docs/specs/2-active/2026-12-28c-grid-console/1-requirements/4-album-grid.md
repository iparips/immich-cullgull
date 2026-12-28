---
created: 2026-12-28
updated: 2026-12-28
---

# The Album Grid

## The Console In The Album Grid

The controls move from the row above the photos to a panel down the right side, starting at the top. It stays in view while the photos scroll, and the grid gives up about one column of photos for it.

Above the four sections:

- The counts of photos, picks and groups, as now.
- "Open", or "Compare" with several selected, and "Compare group". They sit at the top of Plan, as the user asked, since comparing is how they decide what to mark.
- The button that does what Enter would do names it, as in "Compare group 2 (Enter)".

View:

- Filter by year, as now.
- Filter by picked, unpicked, culled or all. This replaces the "Show unpicked" button.
- Sort by oldest or newest first, as now.
- Group by month, on or off. It starts on in the timeline, and off in an album.
- "Auto group", with "Auto group tolerance (sec)" under it, which replaces "Group by time" and its "Gap in seconds" field, per D2 in [the decisions](decisions/1-index.md).

Plan:

- Pick the selected, and cull the selected. The buttons are new, though X already culls a selection.
- Unpick the selected, which is new. It takes the pick off every selected photo that has one.

Commit:

- Delete the culled.
- Archive the selected, at once and whatever their marks, from the button or with Shift+A.
- Delete the unpicked, as now, per D1. It keeps to the year chosen, needs a pick, and is not in the timeline.

Undo:

- Undo the latest cull, delete or archive, then the one before it. The button moves here from the page header, and stays in sight at the foot of the console.

Each photo in the grid keeps its own Pick and Cull buttons.

## Group By Month

- Each month with photos gets a heading with its month and year, such as "March 2024", and its photos start on a new row below.
- Months follow the sort order, and a month with no photo to show has no heading.
- It changes only how the photos are laid out. The groups made for comparing, the selection, the marks and the filters stay as they are.
- The arrow keys, and selecting a range with Shift and a click, carry on across headings.
- A long album stays as quick as without headings: picking, selecting or moving to a photo takes under 0.1 s.

## What Enter Opens

- In the grid, Enter opens what is selected, per D3, and F no longer does anything:
  - One photo selected: that photo alone, even if it is in a group. Several: those photos side by side.
  - A group selected: its photos side by side.
  - Nothing selected: the next group.
