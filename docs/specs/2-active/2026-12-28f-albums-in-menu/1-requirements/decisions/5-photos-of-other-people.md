---
created: 2026-12-28
updated: 2026-12-28
---

# Photos Of Other People

## D6: Should the page take another person's photo out of a shared album, when it may be unable to put it back? [resolved 2026-12-28]

### Decision

Option 1. The user: yes, take them out. Option 2 was recommended for users whose shared albums hold other people's photos.

### Problem

Immich lets the user add a photo to an album only when they own it, a partner shares it with them, or it is in another album they belong to. Taking a photo out has no such limit. So a photo that someone else added can come out, and then be refused when undo tries to put it back.

Scenario: a friend added a photo to the shared album "Trip", and it is in no other album of the user's. The user unticks "Trip" for it by mistake, then presses Z.

The user's own photos can always go back, whichever option is chosen.

### Option 1: Take It Out At Once, And Report A Failed Undo

The photo leaves "Trip" at once. On Z, the page says that Immich refused to put it back. The friend has to add it again.

Pros
- Unticking works the same for every photo, and this is the least to build.

Cons
- The user learns that undo does not work only after the slip.

### Option 2: Ask First For Other People's Photos

The menu says "1 photo is someone else's, and undo may not bring it back", with a button to take it out. The photo stays in "Trip" until the user presses it.

Pros
- The user is warned before the only removals that may be final.

Cons
- One more click for those photos, and the page has to read who owns each photo.

### Option 3: Never Take Out Other People's Photos

The photo stays in "Trip", and the page says that it belongs to someone else.

Pros
- Every removal the page makes can be undone.

Cons
- Such photos have to be taken out in Immich, and the page has to read who owns each photo.

### Recommendation

Option 2: it keeps unticking instant for the user's own photos, and warns where undo may fail. If none of your shared albums hold other people's photos, Option 1 costs nothing.
