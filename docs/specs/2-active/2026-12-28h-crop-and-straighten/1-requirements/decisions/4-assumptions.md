---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- react-easy-crop does the frame, the grid and the tilt, and this page adds the rule against blank corners. The library keeps the frame inside the box around the tilted photo, not inside the photo itself. If the page's own limit fights the library's dragging, the frame has to be built by hand.
- The page's server makes the levelled file with sharp, a widely used image library. It has not been tried under Bun here. If it fails there, the browser makes the file, and the date and place inside it must be copied across separately.
- A levelled photo is saved as a high-quality JPEG, whatever the original's format. If another format is wanted, the suffix rule stays and the file ending changes.
- Losing the motion of a live photo is acceptable, since the original is kept. If it is not, live photos cannot be cropped at all.
- Immich redraws an edited photo in the background, moments after accepting the edit. If that takes long, the page needs a waiting state rather than a short pause.
- A plain crop keeps any turn or flip already made in Immich. Sending an edit replaces all the earlier ones, so leaving them out would undo them. If the two cannot be combined, a photo turned in Immich has to be refused.
- Saving needs new API key permissions: asset.edit.get, asset.edit.create and asset.edit.delete for edits, and asset.upload and asset.copy for new photos. If one is missing from the README, saving fails with a 403.
- The suffix is "-cropped", as in IMG_0001-cropped.jpg, then "-cropped-2" when a levelled copy is levelled again. Another wording is a change of one constant.
- A cull is not copied, since a photo the user has just levelled is one they want. If it were, the next "Delete the culled" would delete the new photo.
- The original's pick comes off along with its favourite, since the new photo carries it. If it stayed, the backup would show among the picks.
- Immich finds the people in the new photo by itself. A face the user tagged by hand on the original has to be tagged again. If that is too much work, the faces have to be copied as well.
- Immich's own copy call adds the new photo to every album of the original, even one the user may only view. The page therefore adds it to the albums itself. If that proves too slow, the copy call can be used where no album is view-only.
