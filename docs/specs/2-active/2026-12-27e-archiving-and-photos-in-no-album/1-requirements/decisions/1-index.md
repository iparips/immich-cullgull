---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Archive photos, and cull those in no album

Four open decisions, none blocking, and one settled. The code follows each recommendation.

- [2-photos-in-no-album.md](2-photos-in-no-album.md) - D1: which photos the new button opens. D5: how photos in no album are deleted
- [3-archiving.md](3-archiving.md) - D2: whether archiving replaces a pick. D3: whether a delete spares archived photos. D4: whether an archived photo counts as the keeper

## Assumptions

- Archiving reaches Immich at once, as a pick does. If it should wait for a button, as deleting does, archived photos need a list of their own until then.
- An archived photo stays in the compare view, so that pressing Archive again undoes it. If it should leave as a culled photo does, it needs a way back like "Bring back the culled".
- A photo archived in Immich beforehand shows as archived, even when it is a favourite or tagged as a pick. If it should show as picked, taking the pick off must not unarchive it.
- The filter and the sort order reset when the page reloads, which "Choose another album" does too. If they should last, the browser has to keep them.
- A partner's photos appear among those in no album when the partner shares them into the user's timeline. Immich refuses to delete them, so "Delete the rest" fails for a group holding one. If the user has such a partner, those photos must be left out.
- The page copes with many thousands of photos in no album, which it reads and lists before a year is chosen. If it is too slow, the year has to be chosen first, and only that year read.
- A photo belongs to the year it was taken in by the browser's time zone. If the camera's own time zone should decide, photos taken around New Year abroad move to the other year.
- The chosen year and the order reset when the page reloads or another album opens. If they should last, they belong in the page's address.
- "Compare group" can open a group from another year, when it was made before the year was chosen. If that confuses, choosing a year has to hide the other groups.
- Immich's archive and search calls work as its published v4.0.1 source says. Neither has run against a real Immich. If they differ, archiving or opening these photos fails with a message.
