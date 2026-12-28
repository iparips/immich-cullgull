---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: Saving A Crop

## D1: Is a crop stored as an edit in Immich, or as a new photo? [resolved 2026-12-28]

### Decision

Option 1, the recommendation, taken by the user: an edit when the photo is not tilted, and a new photo when it is.

### Problem

Immich can store a crop as an edit: a note beside the photo saying which part to show. The original file is untouched, and the edit can be removed later. But an edit turns a photo only by 0, 90, 180 or 270 degrees. Asked for 2 degrees, Immich v4.0.1 refuses.

So a levelled photo has to be a new file, made by this page's server and uploaded to Immich.

Scenario: the user trims the edge off one beach photo, then levels the horizon of another by 2 degrees.

### Option 1: An Edit When It Can Be, A New Photo When Tilted

The trimmed photo stays the same photo in Immich, now shown cropped. The levelled one becomes a new photo.

Pros
- A crop with no tilt loses no quality, and Immich's own editor can change or remove it.
- Nothing is uploaded unless it has to be.

Cons
- Two ways of saving to build and test.
- The two photos behave differently in Immich afterwards, so the tool must say before saving when it will make a new photo.

### Option 2: Always A New Photo

Both beach photos become new photos.

Pros
- One way of saving, and one behaviour to learn.

Cons
- Every crop is compressed again and takes more storage, even a small trim.
- Immich has to find the faces in each new photo again.

### Option 3: Edits Only, With No Tilt

The first photo is trimmed. The second cannot be levelled.

Pros
- The least to build, and nothing is ever uploaded.

Cons
- It drops the horizon, which Immich's own tool lacks too. Little is gained over using Immich.

### Recommendation

Option 1: a plain crop stays reversible, and only a tilt costs a new file.

## D2: When a crop makes a new photo, what happens to the original? [resolved 2026-12-28]

### Decision

None of the three options as written. The user chose:

- The new photo takes the original's file name with a suffix, so it is clear where it came from.
- The new photo gets a copy of the original's metadata, including its favourite, albums and timestamps.
- The original stays in Immich as a backup. It leaves its albums and stops being a favourite.

### Problem

Levelling a beach photo leaves two nearly identical photos in Immich: the tilted original and the level copy. On a page for getting rid of near-duplicates, the original would be one more photo to cull.

Scenario: the user levels a photo that sits in an album, then goes back to the album's grid.

### Option 1: Archive The Original

The grid shows only the level copy. The original is in Immich's archive.

Pros
- The original is kept for good, and Undo already knows how to unarchive.
- This page never shows archived photos, so nothing else has to change.

Cons
- Both files take up storage.
- Immich still shows archived photos inside their albums, so the album there holds both.

### Option 2: Move The Original To Immich's Trash

The grid shows only the level copy. Immich empties its trash after 30 days, unless set otherwise.

Pros
- No duplicate is left anywhere.

Cons
- After that, the full uncropped photo is gone for good.

### Option 3: Leave Both In The Album

The grid shows the original and the copy side by side.

Pros
- Nothing is hidden, and the two can be compared.

Cons
- Each levelled photo leaves the user another one to cull.

### Recommendation

Option 1: it tidies the grid without ever losing the uncropped photo.
