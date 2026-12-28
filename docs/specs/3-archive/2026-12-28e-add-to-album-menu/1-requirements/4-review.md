---
created: 2026-12-28
updated: 2026-12-28
---

# Review

## Requirements Review

2026-12-28. The reviewer's verdict: not ready. The stage is ready for design now that the findings are settled.

### Req-1: Deleting photos can also put an album at the top [parked]

Listing albums makes Immich choose a new cover for any album whose cover photo is in the trash, and a database trigger then sets that album's updated date. Checked in Immich v4.0.1's source, in album.service.ts, album.repository.ts and functions.ts.

Parked as D4, which the user settled on 2026-12-28: the page remembers its own adds.

### Req-2: Two filters on the album list exist only as assumptions [fixed]

The open album, and shared albums the user may only view, were left out by assumption alone.

Fixed: In Scope states both.

### Req-3: Only a criterion says that the menu fits on screen [fixed]

In Scope said that the menu opens at the pointer, which near an edge would cut it off.

Fixed: In Scope says that it shifts.

### Req-4: One criterion checks two behaviours [fixed]

The last check covered both the menu's place and the speed of the search.

Fixed: it is now two checks.

### Req-5: Immich gives no reasons when it makes an album [fixed]

AlbumService.create (Immich) silently drops photos the user may not share, so the page cannot say why.

Fixed: In Scope promises the reason only for albums that already existed.

### Req-6: "Also in" cannot always include the album at once [fixed]

The names of other albums are null while they are being read, per src/page/session/cull-session.ts. A read under way could also replace them with a list that lacks the new album.

Fixed: In Scope says that the album shows once the names arrive.

### Req-7: The menu has no place in the grid console's four kinds [fixed]

That spec says that every control acting on photos belongs to one of four kinds, and adding to an album fits none.

Fixed: an assumption puts the menu outside them.

### Req-8: Small wording and formatting faults [fixed]

AlbumReader.listAlbums (Immich client) keeps the created date and drops only the updated one. The assumptions file had a stray blank line.

Fixed: both are corrected.
