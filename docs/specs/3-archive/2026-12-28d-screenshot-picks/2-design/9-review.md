---
created: 2026-12-28
updated: 2026-12-28
---

# Design Review

2026-12-28. The reviewer's verdict was not ready, with nine findings. Eight are fixed and one part of the eighth is rejected, and the stage is ready for the build.

### Des-1: New tests would break the linter's file limit [fixed]

The linter allows a test file 240 lines. The planned cases took album-grid.test.tsx and session-photo-mover.test.ts to 244 each.

Fixed: those cases have files of their own, and 6-tasks.md states the limit.

### Des-2: AGENTS.md goes stale on a second line [fixed]

It names src/immich and src/server as the packages the page must not import, and src/mistral joins them.

Fixed: 7-readme-text.md replaces that line too.

### Des-3: The link to Mistral's release note is dead [fixed]

The address answers 404. The same one with .md at its end answers 200.

Fixed: the requirements link to the one that works.

### Des-4: A site's own address was dropped though shown in full [fixed]

WebAddress.findFull refused an address with no path. D1 keeps any address the screenshot shows in full.

Fixed: the rule is gone. The instructions to the model say when a domain alone is the address.

### Des-5: Passing server errors ended the whole reading [fixed]

Only 429 and 503 were tried again. Mistral's error glossary asks for a retry after 500, 502 and 504 too.

Fixed: all five are tried again.

### Des-6: No text for an error without a message [fixed]

Mistral's 422 answers hold a detail field and no message.

Fixed: the design gives the text, and a test expects it.

### Des-7: Table columns were out of line [fixed]

Five tables had cells wider than their column.

Fixed: every table is padded again.

### Des-8: Small gaps in the plan [fixed, one part rejected]

A README bullet had no commit, some tests had no pseudocode, useAlbumGrid had no test named, and the check by hand of undo was gone.

Fixed: the first three are filled in. Rejected: the undo check stays out. This change leaves undoing as it is, and a test of AlbumView checks that the button is there after archiving.

### Des-9: Two claims not confirmed [fixed]

The reviewer found no source for a third-party model ignoring descriptions in the schema. A strict schema with an image is untested on this model.

Fixed: the first now names its source, Mistral's API definition. The second was already an assumption, and stays one.
