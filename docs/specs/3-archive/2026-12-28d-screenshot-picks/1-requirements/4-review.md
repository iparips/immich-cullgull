---
created: 2026-12-28
updated: 2026-12-28
---

# Requirements Review

2026-12-28. The reviewer's verdict was not ready, with seven findings. All are fixed, and the stage is ready for design.

### Req-1: The list's format has no stated origin [fixed]

The #picks tag and the shape of each bullet are not in the user's request.

Fixed: the assumption now says the shape follows the picks already in the user's notes.

### Req-2: Behaviour is stated only as assumptions [fixed]

The line format, merging screenshots of one thing, and losing the list on a reload were missing from In Scope. "Source" was also undefined.

Fixed: In Scope now states all three, and says what goes in the brackets.

### Req-3: What follows a successful copy and archive is not stated [fixed]

Nothing said whether the screen closes, where undo is, what shows when there are no picks, or whether going back keeps the selection. Today the selection is lost when the grid closes.

Fixed: In Scope now settles each one, and the return to the grid is also an assumption.

### Req-4: The decisions file is over 120 lines [fixed]

It had 137 lines.

Fixed: it is now a decisions folder, like those of the other active specs.

### Req-5: A claim about the server's settings is wrong [fixed]

The reference to src/server/server-config.ts said every key is required, but FULL_SIZE_MEMORY_GB is optional.

Fixed: it now names that setting as the one to follow.

### Req-6: The Mistral links give no number of images for a request [fixed]

Their descriptions promised limits that the pages do not give. The model's name in the API was unclear too.

Fixed: the references say the number is unpublished, and give the API model ID from Mistral's page.

### Req-7: Two acceptance checks hold two outcomes each [fixed]

Both joined two results in one Then.

Fixed: the second result is now an And line.
