---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: The timeline

## D1: Which photos does the new button open? [resolved 2026-12-27]

### Decision

Option 2, the whole timeline. The user: the same photos as Immich's own page, so that any photo seen there can be culled or archived here.

### Problem

Immich's /photos page shows the whole timeline, photos in albums included. The user asked to go through photos "that are not in an album, but that are simply shown under" that page. This can mean the leftovers, or everything there.

Scenario: the timeline holds 5,000 photos, 4,000 of them in albums. The user presses the button.

### Option 1: Only Photos In No Album

The user sees 1,000 photos. One leaves this view once it is added to an album.

Pros
- The view shrinks as the user sorts, so it works as a to-do list.
- Deleting here never takes a photo out of an album.

Cons
- Similar photos are not compared when one is in an album and the other is not.

### Option 2: The Whole Timeline

The user sees all 5,000 photos, with "Also in" under those in albums.

Pros
- Every similar photo can be compared, wherever it is.

Cons
- Deleting the rest of a group could take photos out of albums the user has finished sorting.
- It is slower to open, and checks every album for names first.

### Recommendation

Option 1: it matches the words "not in an album", and keeps deletes away from sorted photos.

## D5: Can one press delete every unpicked photo in the timeline? [resolved 2026-12-27]

### Decision

Option 2, remove the button from this view. The user: a button to delete that many unpicked photos feels scary, even with an undo. Only the rest of a group, and photos explicitly culled, are deleted here.

### Problem

In an album, "Delete the unpicked" moves every photo without a pick to the trash. In this view, which then held only photos in no album, the same button could offer to delete thousands.

Scenario: the user picks one photo, then presses that button by mistake.

### Option 1: Keep The Button

All but one of the photos go to the trash. "Undo delete" brings them back until the page reloads.

Pros
- Every album and view has the same buttons.

Cons
- After a reload, undoing it means restoring the photos in Immich.

### Option 2: Remove It Here

The button is not there to press. "Delete the culled" remains, and takes only photos the user culled.

Pros
- Every photo deleted was culled by name, or left unpicked in a group the user was comparing.

Cons
- Clearing out many unwanted photos takes a cull on each, or a group at a time.

### Recommendation

Option 2: the size of the mistake outweighs the time saved.
