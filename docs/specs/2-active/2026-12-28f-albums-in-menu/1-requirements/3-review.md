---
created: 2026-12-28
updated: 2026-12-28
---

# Review Notes

## Requirements Review

2026-12-28. The reviewer's verdict: not ready. The stage is ready since the user settled D6.

### Req-1: Some removals cannot be undone [fixed]

Immich v4.0.1 checks the right to share a photo when it is added to an album. Another member's photo can lose that right once it is out, so undo and ticking again are refused. D4 and D5 were answered without this.

Fixed: the user settled it as D6 in [the decisions](decisions/5-photos-of-other-people.md): the page takes them out at once. The requirements now say what the page does when putting back is refused.

### Req-2: Editors can take out any photo [fixed]

The assumption said that Immich refuses an editor some photos. Its access check passes any photo in an album the user belongs to, so the acceptance check on refusals could not pass.

Fixed: the assumption is corrected and the check removed. A photo that had already left the album is not a refusal.

### Req-3: The weekly picks also show "Also in" [fixed]

SentScreenshot (Culling Page) draws OtherAlbums (Culling Page), which the spec did not mention.

Fixed: Out of Scope and the reference name the weekly picks, which keep one line.

### Req-4: The card check contradicted its requirement [fixed]

It wanted every album under "Also in:", while a short name goes beside it.

Fixed: the check allows the name beside "Also in:", and covers the line that counts the rest.

### Req-5: Some cards have room for fewer lines [fixed]

GridRows.CELL_HEIGHT (Culling Page) allows for three rows of labels, which leave about one line for the albums. The reviewer worked this out from the styles, not in a browser.

Fixed: an assumption says what a card with one line shows.

### Req-6: The user's request is not quoted [rejected]

The scope could not be checked against the request, which no file holds.

Rejected: the request was made in an earlier chat, and quoting it from memory would be a guess. The user can check the scope against it.

### Req-7: The menu had no state for a failed read [fixed]

SessionOpener.readOtherAlbumNames (Culling Page) leaves the names null after a failure, as while reading.

Fixed: the menu says that the names could not be read.

### Req-8: Three assumptions run past two sentences [fixed]

They are in [the assumptions](decisions/4-assumptions.md).

Fixed: they are shortened.
