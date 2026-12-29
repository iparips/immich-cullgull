---
created: 2026-12-29
updated: 2026-12-29
---

# Requirements Review Notes

## Requirements Review

2026-12-29. Verdict: not ready, with small spec edits needed. All are made, so the stage is now ready.

### Req-1: Two album methods had no home [fixed]

AlbumReader.listAddable and AlbumReader.listAddableOf (Immich) fitted both columns of the placement table. Only the add menu and cropping call them.

Fixed: every method of the class is now placed, and both go to culling.

### Req-2: Two items broke the rule for shared code [fixed]

ImageReader.readWholePicture (Immich) and Poller (Concurrency) are used only by cropping, yet the table put both in shared.

Fixed: ImageReader splits. Poller stays shared, with the reason: posting must wait for Instagram to process uploads.

### Req-3: Picks are not saved in the browser [fixed]

The acceptance setup said they were. They are Immich tags, and the check left out saved crops, which are in the browser.

Fixed: the check now covers groups, the thumbnail size and a saved crop.

### Req-4: References missed test-files.mjs [fixed]

Its pattern matches only src/testUtils, so moved helpers would be linted and measured as source. The brief for package.json and vite.config.mts was also wrong about which paths each names.

Fixed: the file is listed, and both briefs are corrected.

### Req-5: Nothing checked that a wrong import fails the build [fixed]

It is a main outcome, and the unit suite runs neither Fallow nor ESLint.

Fixed: a check was added. The check on opening a view from its address came out, since the unit suite can cover it.

### Req-6: One check asserted two behaviours [fixed]

It covered both deleting photos and bringing them back.

Fixed: it now covers deleting alone. The suite covers undo.

### Req-7: Class names lacked their system [fixed]

D1 named AssetTrasher and ImageReader alone.

Fixed: both now carry Immich in parentheses.
