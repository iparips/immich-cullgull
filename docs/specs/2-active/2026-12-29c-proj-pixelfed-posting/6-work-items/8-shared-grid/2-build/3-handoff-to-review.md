---
created: 2027-01-01
updated: 2027-01-01
---

# Handoff To Review

2027-01-01. Built from d214940. The gate passed on each of the six code commits, with 2099 tests in 237 files. It was every step of `bun run build`, with the independent steps run side by side.

- useAlbumGrid (Culling) spreads its own ports into those of usePhotoGrid (Shared, new), then sets initialId, startId and replacedPhotos. The design lists each port. Spreading them keeps useAlbumGrid within 20 lines, and usePhotoGrid reads only the ports it declares.
- The describe block in thumbnail-size.test.ts that now calls ThumbnailSize.getCellHeight (Shared) is named after it too. The test plan gives only the change of call.

No findings cleared. The gate passed the first time on each commit.

## How The Page Was Checked

Builds of d214940 and of commit 6 ran in copies outside the repo, in Chrome, against a made-up Immich of 300 generated pictures. A script put both through the same 22 states. They covered the selection, two groups, a culled photo, the menu, a new album's form, the shortcuts pane, months, previews, a long scroll, and an opened photo.

- In every state, both had the same computed styles and positions, for up to 24 cells and for the whole menu, pane and slider.
- A thumbnail size saved by the old build was still in use after the new one took over its address.
- With a real mouse and keyboard, both kept the same selection, closed the menu on Escape, and came back from an opened photo to the same place.
