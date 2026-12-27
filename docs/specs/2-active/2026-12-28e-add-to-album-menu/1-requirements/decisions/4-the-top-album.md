---
created: 2026-12-28
updated: 2026-12-28
---

# The Album At The Top

## D4: Deleting photos can move an album to the top. Is that acceptable? [resolved 2026-12-28]

### Decision

Option 2. The user: go with the recommendation. This replaces the answer to D1.

### Problem

D1 settled that the album at the top is the one Immich updated last. Immich also updates an album when its cover photo is deleted, because it then chooses a new cover. This page deletes photos all the time, and D1 did not mention this.

Scenario: the user adds photos to "Beach", then deletes a bad photo that was the cover of "Recipes". They right-click the next photo to add it to "Beach".

### Option 1: Accept It

"Recipes" is at the top, though nothing was added to it. "Beach" is in its place in the Z to A list.

Pros
- Adds from a phone still count, and the page stores nothing.

Cons
- The top album is least reliable while deleting photos, which is what this page is for.

### Option 2: Remember The Adds Made On This Page

"Beach" is at the top. The page keeps the last album it added to in its state folder. Until the first add, it goes by Immich's date.

Pros
- After the first add, the top album is always the last one used here.

Cons
- Adds made on a phone no longer count.

### Recommendation

Option 2: the top spot saves time only when it can be trusted between one add and the next. This reverses the recommendation in D1.
