---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Finishing a group

One button in the compare view finishes a group. What it does follows from the marks in the group.

## D4: Can a group be finished with photos to archive, but no pick? [resolved 2026-12-27]

### Decision

Yes, and with only culls too. The user: the button follows the marks, and every outcome finishes the group.

| Picked | Culled | To archive | The button                      | Photos with no mark |
|--------|--------|------------|---------------------------------|---------------------|
| Yes    | Any    | None       | Delete the rest                 | Deleted             |
| Yes    | Any    | Some       | Archive some, delete the rest   | Deleted             |
| No     | Some   | None       | Delete the culled               | Stay                |
| No     | None   | Some       | Archive the marked              | Stay                |
| No     | Some   | Some       | Archive and delete the marked   | Stay                |
| No     | None   | None       | Disabled                        | Stay                |

When every photo is picked, there is no rest, so the button is disabled too.

So only a pick lets the button delete a photo the user did not mark. The second row combines this answer with the one on what Archive does when comparing: keep the picks, archive the marked, delete the rest.

### Problem

The button that deletes the rest is disabled until a photo in the group is picked, and says "Pick a photo to keep first". This stops a whole group being deleted by mistake.

Scenario: in a group of three, the user marks one photo for archiving, picks none, and wants the other two gone.

### Option 1: A Pick Is Still Needed

The button stays disabled. The user has to pick a photo, or cull the other two and delete them from the grid.

Pros
- Deleting the rest of a group always leaves a pick.

Cons
- A group with nothing worth picking takes more steps to finish.

### Option 2: A Photo Marked For Archiving Is Enough

The button works: one photo is archived, and two go to the trash.

Pros
- Every group can be finished with one press, once the user has chosen what to keep.

Cons
- A group can end with nothing left in the timeline.

### Recommendation

Option 2: marking a photo for archiving is a choice to keep it, made in that group.

## D3: Does deleting the rest spare a photo archived long ago? [resolved 2026-12-27]

### Decision

Neither option: the question goes away. The user: a photo that is already archived shows neither in the grid nor when comparing, so no group holds one and no delete reaches one.

Immich's /photos page hides archived photos too, but its album page shows them with an archive icon. So an album here can show fewer photos than Immich does.

### Problem

An album can hold photos the user archived in Immich months earlier. They have no pick and no mark here, so they count as "the rest". "Delete the unpicked" in the grid has the same question.

Scenario: a group of five holds one photo archived last year. The user picks one other photo and finishes the group.

### Option 1: Spare It

Three photos go to the trash. The archived one stays, labelled "Archived".

Pros
- A choice made in Immich is not undone by accident.

Cons
- To delete old archived photos, the user has to cull each one.

### Option 2: Delete It

Four photos go to the trash, the archived one included.

Pros
- The rule is simple: what is neither picked nor marked goes.

Cons
- A photo the user meant to keep out of sight is deleted instead.

### Recommendation

Option 1: archiving a photo says it is worth keeping.
