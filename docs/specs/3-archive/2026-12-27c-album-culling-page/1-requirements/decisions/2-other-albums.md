---
created: 2026-12-27
updated: 2026-12-27
---

# Decision: Photos In Other Albums

Sizes here are illustrative.

## D1: What happens to an unpicked photo that is also in another album? [resolved 2026-12-27]

### Decision

A form of option 1. The user: show the other albums a photo is in as metadata under each photo, so that they know when they choose to trash it. The names show wherever the photo does, not only on the review screen. Trashing it removes it from all of them.

### Problem

Moving a photo to the trash removes it from every album, not only the one being culled. A photo can be in several albums, catch-all ones included.

Scenario: the user culls "Beach Holiday". One unpicked photo is also in "Photo Frame", which feeds a digital frame at home. Another is also in "All Photos".

### Option 1: Trash It, With A Warning

Both photos go to the trash. The review screen first marks each with the names of its other albums.

Pros
- One action always clears the whole album.

Cons
- A missed warning takes a photo off the digital frame.

### Option 2: Remove It From This Album Only

Both photos leave "Beach Holiday" but stay in Immich, because each is in another album. Only photos in no other album are trashed.

Pros
- Culling one album can never damage another.

Cons
- Photos in "All Photos" are never trashed, so culling frees little space for them.

### Option 3: Option 2, Except For Albums The User Marks As Not Counting

The user marks albums such as "All Photos" once, in the page's settings. The "All Photos" photo is trashed, and the frame photo only leaves "Beach Holiday".

Pros
- Protects chosen albums while still clearing out real rejects.

Cons
- A setting to fill in before the first cull, and to keep up to date.

### Recommendation

Option 3: about half the overlap is with catch-all albums, where option 2 would never delete a reject, and option 1 puts the digital frame at risk.
