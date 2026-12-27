---
created: 2026-12-27
updated: 2026-12-27
---

# Design Decisions

D1 to D8 are in the [requirements decisions](../1-requirements/decisions/1-index.md).

## D9: Is the year chosen in the grid part of the address? [resolved 2026-12-27]

### Decision

Option 1. The user: it is part of the address, but as a filter, like a parameter. So 2021 is `?year=2021` at the end of the address, as "Show unpicked" is `?show=unpicked`.

### Problem

The grid has a list of years, which shows only the photos of the year chosen. "Show unpicked", the other filter on the grid, goes into the address, so a reload keeps it. Nothing says yet whether the year does.

Scenario: the user chooses 2021 in an album that covers ten years, then reloads the page.

### Option 1: Part Of The Address

The user still sees only 2021. Going back after choosing a year shows every year again.

Pros
- Both filters on the grid behave the same.
- One year of an album can be bookmarked.

Cons
- Trying several years adds a step for each, so going back passes through all of them.

### Option 2: Not Part Of The Address

The user sees all ten years, and chooses 2021 again. Going back never changes the year.

Pros
- Shorter addresses, and fewer steps to go back through.

Cons
- A reload quietly shows more photos than before, and "Delete the unpicked" then covers them all.

### Recommendation

Option 1: it is a filter on the grid, which is why "Show unpicked" is in the address. It costs only a few lines.

## Assumptions

- Ungrouping a group's last photo opens the grid, not the next group. If the user expects the next one, CullState.replaceGroup selects it instead.
- Taking a photo out of a comparison adds no step, since its address stays the same, so going back does not undo it. If it should, that call pushes instead of replacing.
- "Group by time" makes new groups even where the photos are the same, so going back to an older time group opens the grid. If that annoys, unchanged groups can keep their id.
- The page is used in Chrome. Safari may throw an error after a burst of address changes, and usePageAddress.push would then have to catch it.
- An album deleted in Immich leaves its small entry of groups in the browser. If those add up, the page can remove entries for albums not in the list.
- Going back to the list of albums and straight in again can read the album before a pick has been saved, though the pick still reaches Immich. If this is noticed, the list has to wait for unsaved picks.
