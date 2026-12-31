---
created: 2026-12-31
updated: 2026-12-31
---

# Decisions: Ungrouped

## D9: How does the user take one photo out of a group? [open, blocking]

Blocks the design of Ungrouped. Until it is built, Option 2 holds, since groups are made in Immich too.

### Problem

The Posts page can make a group, and add photos to one. Nothing says how a photo leaves. "Undo" takes back only the latest grouping.

Scenario: the user grouped five photos as Night market yesterday. Today, reading the caption, they see that one of the five is from another evening.

### Option 1: A Button On The Group's Page

Each photo of a group not yet published has "Take out of the group". It takes the tag off in Immich, and the photo is back under Ungrouped. A queued group then has to be approved again.

Pros
- The mistake is put right where it is seen.

Cons
- One more button, and one more way a queued group can change.

### Option 2: In Immich Only

The user opens the photo in Immich, removes its tag, returns to the Posts page and presses "Refresh".

Pros
- Nothing to build.

Cons
- The user has to know which tag to remove, among all the photo's tags.

### Recommendation

Option 1: the page puts the tag on, so it should be able to take it off. The posting idea asks for this too.
