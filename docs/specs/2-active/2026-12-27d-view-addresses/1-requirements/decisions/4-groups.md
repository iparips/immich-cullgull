---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Keeping groups

## D6: How does the user get rid of groups they do not want? [resolved 2026-12-27]

### Decision

A "Delete group" button in the grid. The user: when they select a photo in a group and press it, the group that photo belongs to is deleted.

The photos stay in the album, and do not count as looked at. This drops one unwanted group and leaves the good ones, which neither option below does.

### Problem

A reload clears every group today. Once groups are kept, it no longer will. "Group by time" replaces the time groups but keeps those made by hand. The only other way to drop a whole group is to finish it, which marks its photos as looked at.

Scenario: the user groups five photos by hand, then sees they do not belong together.

### Option 1: A Button That Clears The Groups

The user presses "Clear groups" in the grid. Every group goes, and no photo counts as looked at.

Pros
- One press gives the clean start a reload gives now.

Cons
- It clears the good groups along with the bad one.
- One more button in a full toolbar.

### Option 2: Nothing New

The user ungroups the photos one at a time, or finishes the group and has its photos skipped by "Group by time".

Pros
- No new button.

Cons
- Unwanted groups stay from one day to the next.

### Recommendation

Option 1: keeping groups takes away the only quick way to clear them, so something has to replace it.

## D2: What does a group's address open after a reload? [resolved 2026-12-27]

### Decision

The same group, with every other group still there. The user: keep groups in the browser's local storage, so that refreshing the page by accident means no rework, and remove a group once it is processed.

This is option 3 without its main cost, as the browser stores the groups rather than the server.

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
