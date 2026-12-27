---
created: 2026-12-27
updated: 2026-12-27
---

# Review Notes

## Requirements Review

2026-12-27. The reviewer's verdict was not ready. Nine findings are fixed and one is rejected, so the stage is now ready.

### Req-1: What a delete does with a marked photo was not stated [fixed]

"Delete the unpicked" could have trashed a photo marked for archiving.

Fixed: it spares the photo. "Show unpicked" and "Group by time" leave it out.

### Req-2: Archiving from the grid did not say what happens to other marks [fixed]

A culled photo could have kept its cull while in the archive.

Fixed: it loses a cull or a mark for archiving, and keeps a pick.

### Req-3: Undo was under-specified [fixed]

Nothing said whether marks return, or how an archive and an earlier delete share the undo.

Fixed: one button takes back the last action, and every photo returns as it was.

### Req-4: The table of cases missed a group with every photo picked [fixed]

It gave "Delete the rest" with no rest to delete.

Fixed: the button is disabled there, as it is in the code.

### Req-5: The index said the first version is committed [fixed]

The timeline part was not committed when the review ran.

Fixed: the index no longer says so.

### Req-6: The motivation described the page before the first version [fixed]

It said the list has no filter, which the code now has.

Fixed: it is in the past tense, and In Scope says what is built.

### Req-7: The references missed the code behind the main button [fixed]

src/culling/group-rest.ts and two others were absent, while the sort orders needed no change.

Fixed: those three replace the sort orders and the timeline filter.

### Req-8: Three acceptance checks asserted several outcomes [fixed]

Finishing a group asserted three.

Fixed: each asserts one.

### Req-9: Long sentences, long bullets and one repeated list [fixed]

One sentence ran to 38 words.

Fixed: most are shortened or split, and the list of gaps is only in the index.

### Req-10: The reason given for hiding archived photos is wrong for albums [rejected]

Immich's album page does show archived photos.

Rejected: the user was told so in the session. Their wish to hide them is clear without it.
