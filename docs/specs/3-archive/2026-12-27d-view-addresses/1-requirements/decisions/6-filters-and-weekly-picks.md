---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: Filters, months and weekly picks

The page gained these after the design was written. D9, on the year, is in the [design decisions](../../2-design/6-decisions.md).

## D10: Are all the grid's filters part of the address? [resolved 2026-12-28]

### Decision

Option 1, all three filters. The user took the recommendation.

### Problem

The grid has three filters: one for marks, such as "Unpicked" or "Starred", one for the year, and one for "Landscape" or "Portrait". The user has already put two of these choices in the address: showing only the unpicked photos, and the year. Nothing covers the other marks, or the orientation.

Scenario: the user chooses "Starred" and "Portrait", then reloads the page.

### Option 1: All Three Filters

The user still sees only starred portraits. The address ends in `?show=starred&orientation=portrait`.

Pros
- Every filter behaves the same, and any mix can be bookmarked.

Cons
- Each filter change adds a step for the browser's back button to undo.

### Option 2: Only The Unpicked And The Year

The user sees every photo again.

Pros
- Shorter addresses, and fewer steps to go back through.

Cons
- A reload keeps some filters and drops others, with nothing to say which.

### Recommendation

Option 1: it follows the choice already made for the unpicked photos and the year.

## D11: Is "Group by month" part of the address? [resolved 2026-12-28]

### Decision

Option 1, part of the address when changed. The user took the recommendation.

### Problem

"Group by month" puts a heading above each month's photos. It starts on in the timeline and off in an album, and a reload sets it back to that.

Scenario: the user turns the month headings on in an album, then reloads the page.

### Option 1: Part Of The Address When Changed

The headings are still there. The address ends in `?month=on`, or in `?month=off` for a timeline with them turned off. An unchanged setting adds nothing.

Pros
- A reload shows the grid as it was.

Cons
- Turning the headings on or off adds a step for the browser's back button to undo.

### Option 2: Not Part Of The Address

The headings are gone, and the user turns them on again.

Pros
- Going back never changes the headings.

Cons
- A bookmark cannot keep the headings.

### Recommendation

Option 1: it is set beside the filters, so it should last as they do. It costs only a few lines.

## D12: What does reloading the weekly picks open? [resolved 2026-12-28]

### Decision

Option 1, open the grid. The user: the photos are deleted by then, so the list cannot be opened again. A small message tells the user why the grid shows.

### Problem

"Summarise" sends the selected screenshots to Mistral, an outside service, and shows the list of picks it returns. The list can be edited, but is not kept, so a reload loses it. Under either option the view has an address, and the browser's back button leaves it for the grid.

Scenario: the user summarises 12 screenshots, corrects two picks, then reloads the page by accident.

### Option 1: Open The Grid

The user sees the album's grid, and a line saying that the list was not kept. Going forward to the list does the same.

Pros
- Nothing goes to Mistral unless the user asks.

Cons
- The user has to select the screenshots again.

### Option 2: Read The Screenshots Again

The user waits, then sees a new list without the two corrections. Going forward to the list does the same.

Pros
- The screenshots need not be selected again.

Cons
- Every reload sends the 12 screenshots again, and pays for it.

### Recommendation

Option 1: a reload should not send photos to an outside service.
