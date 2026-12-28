---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- A levelled photo is saved as a high-quality JPEG, whatever the original's format. If another format is wanted, the suffix rule stays and the file ending changes.
- Losing the motion of a live photo is acceptable, since the original is kept. If it is not, live photos cannot be cropped at all.
- Immich redraws an edited photo in the background, moments after accepting the edit. If that takes long, the page needs a waiting state rather than a short pause.
- The suffix is "-cropped", as in IMG_0001-cropped.jpg, then "-cropped-2" when a levelled copy is levelled again. Another wording is a change of one constant.
- A cull is not copied, since a photo the user has just levelled is one they want. If it were, the next "Delete the culled" would delete the new photo.
- The original's pick comes off along with its favourite, since the new photo carries it. If it stayed, the backup would show among the picks.
- Immich finds the people in the new photo by itself. A face the user tagged by hand on the original has to be tagged again. If that is too much work, the faces have to be copied as well.
