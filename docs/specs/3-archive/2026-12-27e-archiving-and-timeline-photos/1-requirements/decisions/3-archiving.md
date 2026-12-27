---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Archiving

## D6: What happens to photos marked for archiving when the group is not finished? [resolved 2026-12-27]

### Decision

Option 1, save the mark. The user took the recommendation, and named the tags: "to-be-archived" for this mark, and "to-be-deleted" for a cull in place of "cull".

### Problem

A cull is saved in Immich as the tag "cull". It is still there after a reload, and "Delete the culled" in the grid deals with it later. A mark for archiving needs an answer to the same question.

Scenario: the user compares five photos, marks two for archiving, presses Escape and closes the page. They come back the next day.

### Option 1: Save The Mark, As Culls Are

The two photos are still marked, as the tag "archive" in Immich. The grid offers "Archive the 2 marked".

Pros
- Archive and Cull behave alike, and no choice is lost.
- Photos can be marked one at a time while viewed alone, then archived together.

Cons
- One more tag in Immich, and one more button in the grid.

### Option 2: Drop The Mark

The two photos have no mark, and the user chooses again.

Pros
- Nothing extra is stored in Immich.

Cons
- A reload or a closed tab loses the choices made in an unfinished group.

### Recommendation

Option 1: the user described this mark as similar to a cull, and culls are saved.

## D2: Can a photo be both picked and archived? [resolved 2026-12-27]

### Decision

Neither option whole. The user: archiving works differently in the two places.

- When comparing, Archive marks a photo for archiving, as Cull marks one for deletion. A photo has one mark: pick, cull or archive. One button then finishes the group: it keeps the picks, archives those marked and deletes the rest.
- In the grid, the user selects several photos and archives them at once. The grid can undo it.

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
