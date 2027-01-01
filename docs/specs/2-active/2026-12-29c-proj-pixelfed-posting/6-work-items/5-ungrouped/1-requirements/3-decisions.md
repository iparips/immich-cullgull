---
created: 2026-12-31
updated: 2027-01-02
---

# Decisions: Ungrouped

## D12: Does a group made with an old tag get its old caption back? [resolved 2027-01-02]

### Decision

Option 1. Taken by default, so the user can still change it.

### Problem

Cullgull keeps the caption and alt text of a group whose photos have all left it, under the group's tag. Immich keeps the empty tag too. So the same tag can be used for a new group.

Scenario: the user made Night market, typed a caption, then pressed "Undo" because one photo was missing. They select the photos again, and type Night market again.

### Option 1: The Old Text Comes Back

The new group opens with the caption typed before. The page says so when the group is made.

Pros
- Nothing the user typed is lost, and "Undo" costs no text.
- It is what happens today when a tag is taken off in Immich and put back.

Cons
- A new group that only shares the name starts with a caption meant for other photos.

### Option 2: The Group Starts Empty

The old caption and alt text are deleted when the new group is made.

Pros
- A new group never holds text from an earlier one.

Cons
- Grouping the same photos again after "Undo" loses what was typed.

### Recommendation

Option 1: text is hard to write again, and easy to delete.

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
