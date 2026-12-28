---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: Hiding The Original

## D4: Does the original go to Immich's archive once a levelled copy replaces it? [resolved 2026-12-28]

### Decision

Option 1, the recommendation, taken by the user: the original is archived.

### Problem

The user levels a photo named IMG_0001.jpg. The page makes IMG_0001-cropped.jpg, takes the original out of its albums, and removes its favourite. The original is still in the Immich timeline, which shows every photo that is not archived.

Scenario: a week later the user opens "All photos in the timeline" on this page to cull it.

### Option 1: Archive It

The timeline shows only IMG_0001-cropped.jpg. The original is under Archive in Immich.

Pros
- The backup stays out of the way in this page and in Immich's timeline.
- It cannot be culled by mistake here, since this page never shows archived photos.

Cons
- The user has to know to look in the archive to find it.

### Option 2: Leave It In The Timeline

The timeline shows both photos next to each other, the original with no pick or favourite.

Pros
- The original is easy to find beside its copy.

Cons
- "Auto group" puts the two together as near-duplicates, and "Delete the unpicked" then deletes the backup.

### Recommendation

Option 1: a backup should not turn up among the photos to be culled.
