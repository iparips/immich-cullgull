---
created: 2027-01-01
updated: 2027-01-01
---

# Second Design Review Notes

## Design Review (round 2)

2027-01-01, of the revised design. Verdict: not ready, with 11 findings. All are fixed, and the stage is ready.

### Des-14: ESLint would refuse the new views' folder [fixed]

A path with groups/ in it reads as the package src/posting/groups.

Fixed: the folder is views/group-pages.

### Des-15: The schema test would find a sixth table [fixed]

AUTOINCREMENT makes SQLite add sqlite_sequence.

Fixed: the post table does without it, since no post is ever deleted.

### Des-16: ZonedTimes.buildForBrowser had no test [fixed]

The coverage gate fails on a function no test runs.

Fixed: it has one.

### Des-17: Nothing could write the warning about unread limits [fixed]

PostRoutes does not know the host.

Fixed: PostsViewReader.read takes areLimitsOld, and words it from the account it reads.

### Des-18: A photo with no preview would show a status, not a reason [fixed]

ImmichError's message is the status and the path.

Fixed: PhotoPreparer words a 404. That Immich answers 404 is an assumption.

### Des-19: Some docs went stale without replacement text [fixed]

Deleting the database now loses captions, and three architecture files call this feature unbuilt.

Fixed: 3-tasks-and-docs.md has the text for each.

### Des-20: The row had no words for a tag below the title [fixed]

"In two groups" is untrue of such a photo.

Fixed: the row says "one has two tags", which is true of both cases.

### Des-21: PhotoPreparer had no AbortSignal to pass [fixed]

ImageReader.readImage requires one.

Fixed: it passes one that never fires, and the design says why.

### Des-22: A line reference was off by one [fixed]

The render helper of app.test.tsx is at lines 15-16.

Fixed: the range is corrected.

### Des-23: A table held backticks [fixed]

In interfaces/5-server.md.

Fixed: they are gone.

### Des-24: The project's index was behind [fixed]

It showed no review for this work item.

Fixed: its row has both reviews.
