---
created: 2026-12-31
updated: 2027-01-01
---

# Decisions: Ungrouped

## D11: Where does the user pick a published photo, to post it again? [resolved 2027-01-01]

### Decision

Option 1, the "Show published" tick. The user: "go with option 1".

### Problem

A published photo may go out again in another group. But Ungrouped shows only photos that are in no group, and a published photo is still in the group it was published with. Nothing else in Cullgull can put a photo in a group.

Scenario: a photo of a tram went out in Lisbon trams in March. In December the user wants it in a new group, Best of the year.

### Option 1: A "Show Published" Tick Under Ungrouped

The user ticks it, and the published photos join the grid, each marked with the date it went out. They select the tram with the others and press G. The tick is off at first.

Pros
- Published and new photos can go in one group, chosen in one place.

Cons
- One more control on the page, and the grid is no longer only loose photos while it is ticked.

### Option 2: From The History

The user opens Lisbon trams in the History, and chooses "Add to a group" on the tram.

Pros
- Ungrouped stays as simple as it is.

Cons
- A collection from ten earlier posts means opening all ten.

### Option 3: In Immich Only

The user gives the tram the new group's tag in Immich, then presses "Refresh".

Pros
- Nothing to build.

Cons
- The user has to tag by hand in Immich, which Cullgull is meant to spare them.

### Recommendation

Option 1: a collection of earlier photos is the likeliest reason to post one again, and it is chosen from a grid.

## D9: How does the user take one photo out of a group? [resolved 2027-01-01]

### Decision

Option 1, with U as its shortcut. The user: "option 1 is the way. Also shortcut U should do it same as in culling ui." Until Ungrouped is built, Option 2 holds.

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
