---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: The Orientation Filter

## D4: Does "Delete the unpicked" keep to the orientation chosen? [resolved 2026-12-28]

### Decision

Option 2, with a warning on the button. The user: unpicked has nothing to do with orientation, so it deletes all the unpicked regardless. The button should say when a filter hides some of them.

### Problem

The grid's "Delete the unpicked" keeps to the year chosen, but ignores the marks filter. "Auto group" does the same. The orientation filter could follow either pattern.

Scenario: an album has 30 unpicked landscape photos and 20 unpicked portraits. You choose Landscape, then press "Delete the unpicked".

### Option 1: Keep To The Orientation, As With The Year

Deletes the 30 landscape photos, and the button names the orientation as it names the year. "Auto group" groups only landscape photos.

Pros
- Portraits you cannot see are never deleted by that button.

Cons
- A burst holding both orientations is grouped without its portraits.

### Option 2: Ignore It, As With The Marks Filter

Deletes all 50, the 20 hidden portraits among them. "Auto group" groups both orientations.

Pros
- Bursts are grouped whole.

Cons
- One press deletes photos the grid is not showing.

### Recommendation

Option 1: a delete should not reach photos hidden by a filter that has nothing to do with picks.
