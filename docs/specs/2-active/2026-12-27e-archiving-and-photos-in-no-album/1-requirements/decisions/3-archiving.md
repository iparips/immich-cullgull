---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Archiving

## D2: Can a photo be both picked and archived? [open]

### Problem

Pick and Cull replace each other: culling a picked photo unpicks it. Archive is a third button beside them. In Immich itself, a photo's archive state is separate from its tags.

Scenario: the user archived a photo in Immich last year. It is in the album being culled, and the user presses Pick on it.

### Option 1: One Choice At A Time

The photo becomes picked, and returns to Immich's timeline.

Pros
- Each photo shows one answer, and the three buttons behave alike.

Cons
- Picking an archived photo changes Immich's timeline, which the user may not expect.

### Option 2: Archive Is Separate

The photo is picked and stays archived. Both buttons show as on.

Pros
- Picking never changes the timeline.

Cons
- A photo can be culled and archived too, so a further rule must say whether it is deleted.

### Recommendation

Option 1: the user asked for archiving "in addition to" picking and culling, which reads as a third choice.

## D3: Do the delete buttons spare archived photos? [open]

### Problem

"Delete the rest" and "Delete the unpicked" take every photo without a pick. An archived photo has none.

Scenario: in a group of five, the user picks one photo, archives another and presses "Delete the rest".

### Option 1: Spare Them

Three photos go to the trash. The archived one stays.

Pros
- Archiving is a safe way to keep a photo.

Cons
- Photos archived in Immich long ago are spared too, so clearing them out means culling each one.

### Option 2: Delete Them

Four photos go to the trash, the archived one included.

Pros
- The buttons keep one simple rule: no pick, no photo.

Cons
- A photo the user chose to archive a moment ago is deleted.

### Recommendation

Option 1: archiving says the photo is worth keeping.

## D4: Can an archived photo stand in for the pick a delete needs? [open]

### Problem

"Delete the rest" stays disabled until one photo in the group is picked, saying "Pick a photo to keep first". "Delete the unpicked" needs one pick in the album.

Scenario: in a group of three, the user archives one photo, picks none, and wants the other two gone.

### Option 1: A Pick Is Still Needed

The button stays disabled. The user culls the other two, then presses "Delete the culled" in the grid.

Pros
- An album holding one old archived photo cannot be deleted down to it by a single press.

Cons
- Deleting the rest of such a group takes more steps.

### Option 2: An Archived Photo Is Enough

The button works, and the two photos go to the trash.

Pros
- Groups with nothing worth picking are finished in one press.

Cons
- Any photo archived in the past unlocks "Delete the unpicked" for its whole album.

### Recommendation

Option 1: the extra steps are few, and the need for a pick guards against the largest delete on the page.
