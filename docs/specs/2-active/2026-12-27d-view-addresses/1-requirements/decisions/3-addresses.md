---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: What an address holds

## D2: What does a group's address open after a reload? [open, blocking]

Blocks the design of the addresses, and of anything that has to be saved.

### Problem

Groups last only while the page is open. After a reload there are none, so an address ending in group/3 has nothing to show. A comparison of photos selected in the grid has the same problem.

Scenario: the user has grouped an album by time, is looking at group 3, and reloads the page.

### Option 1: Open The Album's Grid

The user sees the grid with no groups, and a line saying the group is no longer open. Pressing "Group by time" makes the time groups again, less those already looked at.

Pros
- Nothing new to save.

Cons
- Groups made by hand are lost, as they are on a reload now.

### Option 2: Put The Photos In The Address

The user sees the same photos side by side. The other groups are still gone.

Pros
- A comparison can be bookmarked.

Cons
- Each photo adds 37 characters, so a group of 60 makes an address of over 2,000.
- "Next group" has nowhere to go.

### Option 3: Save The Groups

The user sees group 3, with every other group still there.

Pros
- Groups made by hand survive closing the page.

Cons
- The server has to store groups for each album, and drop photos deleted since. That is more work than the rest of this feature.

### Recommendation

Option 1: time groups take one press to make again, and saving groups can be added later without changing the addresses.

## D3: Does an address name a photo by its number or its Immich ID? [open]

### Problem

The user's example was album/photo/1. A photo's number is its place in the album, and that changes when an earlier photo is deleted.

Scenario: the user bookmarks the fifth photo, deletes the first two, then opens the bookmark.

### Option 1: The Immich ID

The bookmark opens the same photo. The address ends in something like photo/3f2a9c1e-7b44-4d0a-9e55-0c1d2e3f4a5b.

Pros
- An address always means one photo.

Cons
- It is long, and says nothing to a person reading it.

### Option 2: The Number

The bookmark opens a different photo, the one that was seventh. The address ends in photo/5.

Pros
- Short, and shows how far through the album the user is.

Cons
- Going back or forward after a delete can open the wrong photo.

### Recommendation

Option 1: photos are deleted here all the time, so numbers would keep pointing at the wrong one. The view already says "5 of 200". Groups would keep their numbers, as they do not outlast the page.

## D5: Is "Show unpicked" part of the address? [open]

### Problem

"Show unpicked" filters the grid to the photos not picked, and the button becomes "Show all". A reload shows every photo again.

Scenario: the user presses "Show unpicked", then reloads the page.

### Option 1: Part Of The Address

The user still sees only the unpicked photos. Going back after pressing the button does not undo the filter: the address changes without adding a step.

Pros
- The filter survives a reload, and can be bookmarked.

Cons
- Every address inside the album has to carry it.

### Option 2: Not Part Of The Address

The user sees every photo, and presses the button again.

Pros
- Shorter addresses.

Cons
- A reload quietly shows more photos than before.

### Recommendation

Option 1: it costs only a few lines, and a reload then shows what was there before.
