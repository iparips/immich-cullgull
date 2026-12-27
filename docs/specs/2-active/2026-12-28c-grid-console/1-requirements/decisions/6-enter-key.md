---
created: 2026-12-28
updated: 2026-12-28
---

# What Enter Opens

## D3: What does Enter do when no photo is selected? [resolved 2026-12-28]

### Decision

Neither option. The user: what is selected decides.

- A photo selected: Enter opens that photo, even if it is in a group.
- A group selected: Enter compares its photos.
- Nothing selected: Enter opens the next group.

### Problem

With nothing selected, F opens the photo that has the focus, the one the arrow keys move. Enter opens a group side by side instead. Once F goes, Enter has both jobs.

Scenario: the user groups by time, which moves the focus to the first photo of group 1, and presses Enter. Later they move the focus to a photo in no group, and press Enter again.

### Option 1: Open The Focused Photo's Group, Or Else The Photo

The first Enter compares group 1. The second opens the photo alone.

Pros
- Going from group to group still takes only Enter.

Cons
- To see a grouped photo alone, the user selects it with Space first, or double-clicks it.

### Option 2: Always Open The Focused Photo

Both presses open one photo. From there, Enter opens its group, as today.

Pros
- Enter does one thing.

Cons
- Opening a group takes two presses.

### Recommendation

Option 1: comparing groups is what the page is for.
