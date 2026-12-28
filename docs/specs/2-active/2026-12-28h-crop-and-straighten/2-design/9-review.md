---
created: 2026-12-28
updated: 2026-12-28
---

# Design Review Notes

## Design Review

2026-12-28. The reviewer said not ready. Ten findings, all fixed, one of them with a part rejected, so the stage is ready.

### Des-1: Several reasons for a failure never reached the page [fixed]

PageServer.answerError hides the text of any error but a refusal or an ImmichError. The design threw others for a slow Immich, a refusing album and an unknown outcome.

Fixed: 3-saving.md says which two errors carry a reason, and the interfaces name the one each method throws.

### Des-2: useScreen changed while the design was written [fixed]

The review of the view addresses build made it drop a last photo that has gone, and brought it to the limit of 20 lines. Undo in the grid would then have lost the focus.

Fixed: AlbumScreen calls useReplacedAddress, and useScreen leads the last photo to its successor before dropping it. Line numbers are those of commit aa0fde5.

### Des-3: Docs would have gone stale without new text [fixed]

The README's words on Undo, the user guide's sections of buttons, and the descriptions of its culling page were not covered.

Fixed: 6-tasks.md holds the text for each.

### Des-4: CropBodies had no tests [fixed]

Fixed: it has a heading in unit-tests/08-routes-and-log.md.

### Des-5: A method had two names, and others no class [fixed]

3-saving.md said PhotoEditor.restore for PhotoEditor.undo.

Fixed: that, and the bare names in the test plan and interfaces.

### Des-6: Four gaps in the interfaces [fixed]

LevelledFile.make could be given no size, LevelledPhoto was not exported, a signal was missing, and so was the AssetSearcher that ArchiveRepository needs.

Fixed: each is now stated.

### Des-7: Settled facts were listed as assumptions [fixed]

Immich's source confirms who may take photos out of an album, the names of the permissions, and what its copy call does. The design settles how a crop joins earlier turns.

Fixed: they are gone from both lists. The reason for not using the copy call is in 3-saving.md.

### Des-8: Messages were missing from the exact list [fixed]

Fixed: 5-the-tool.md gives every one.

### Des-9: The log level of an edit not redrawn in time was unclear [fixed]

Fixed: it is a warning of its own in 6-tasks.md.

### Des-10: Smaller points [fixed]

- The address of an original can end in a question mark, so the test plan checks its path.
- Each wireframe now has a disabled control, the references name the remaining files, and long bullets are shorter.
- Rejected in part: naming the system after every class. One sentence at the top of 2-design.md says it for all of them, as in the view addresses design.
