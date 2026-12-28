---
created: 2026-12-28
updated: 2026-12-28
---

# Crop and straighten one photo

## Motivation

A photo worth keeping often needs a tighter frame or a level horizon. This page cannot do either. Immich's own crop tool is limited: it turns a photo only in steps of 90 degrees, so it cannot level a horizon that is off by two.

The user asked for "a crop feature that shows a grid, allows me to crop to an orientation and allows me to align the horizon", in the view of one photo.

## In Scope

Opening the tool:

- With one photo open, a "Crop" button and the R key open the crop tool on that photo.
- The tool is not offered for a video.

Framing:

- A frame lies over the photo, with a grid of thirds inside it.
- The user chooses landscape or portrait, and the shape of the frame. The shapes are the photo's own, 1:1, 5:4, 4:3, 3:2 and 16:9, per D3 in [the decisions](decisions/1-index.md).
- The user resizes the frame by its corners, which keeps its shape, and moves and zooms the photo within it.
- "Black out" and the L key make what the crop cuts off black, to judge the crop by.

Levelling the horizon:

- A slider tilts the photo up to 45 degrees either way, in steps of 0.1. Keys do the same, and so does dragging anywhere outside the frame.
- While the photo is being tilted, the grid gets finer, to line the horizon up against.
- The photo zooms in as it tilts, so the frame never holds a blank corner.

Finishing:

- "Save" keeps the crop, and shows the cropped photo in the view of one photo.
- "Reset" puts the frame and the tilt back to how they were when the tool opened.
- "Cancel" and Escape leave without changing anything.
- When Immich refuses a crop, the page says why and the tool stays open with the frame as it was.
- The undo button takes back a saved crop, whichever way it was saved.
- The README lists the new API key permissions, and the user guide in docs/user describes the tool and its keys. Without those permissions, everything else still works.

Saving without a tilt, per D1, unless it is a live photo:

- The crop is stored in Immich as an edit of the same photo. The original file is unchanged.
- Opening the tool on that photo again shows the whole photo, with the frame where it was saved.

Saving with a tilt, or any crop of a live photo, per D1, D2 and D4:

- The page makes a new photo and uploads it to Immich. The tool says so before the user saves.
- Opening the tool on the new photo shows the original with the frame that was saved, in the browser it was cropped in. Saving again replaces the new photo.
- Immich refuses to edit a live photo, so its new photo is a still. The tool says that too.
- When Immich has no full-size picture of the photo, as for HEIC and raw photos with its full-size image setting off, the page refuses to make the new photo, per D5. Only then does it name the setting: it says nothing up front, nor for a photo that has a full-size picture. The user guide names the setting too.
- The new photo is named after the original with a suffix, as in IMG_0001-cropped.jpg.
- It takes the original's date taken, place, camera details, description, rating, tags, pick, favourite and albums. It does not take a cull.
- The original stays in Immich as a backup. It leaves its albums, loses its favourite, pick or cull, and goes to the archive, so this page no longer shows it.
- An album the user may only view stays as it is: the original remains in it, and the new photo does not join.
- The original changes only once the new photo has everything. If a step before that fails, the original is as it was, and the page says what went wrong.
- Undo moves the new photo to Immich's trash, and takes the original out of the archive, with its albums, favourite, and pick or cull back.

## References

### Task

- src/page/hooks/photo/photo-actions.ts - open first: what the keys and buttons of the view of one photo do
- src/page/views/photo/photo-toolbar.tsx - open when placing the "Crop" button
- src/page/hooks/shortcuts/use-shortcuts.ts - open when adding the slider: it ignores every key while an input has the focus, so Escape would stop working after a drag
- src/page/views/photo/photo-view.tsx - open when placing the crop tool, since it draws the photo
- src/page/session/undo/undo-history.ts - open when making a crop undoable
- src/immich/immich-request-sender.ts - open when saving, since it sends only JSON where an upload needs a form, and drops Immich's reason for refusing
- src/immich/archive-repository.ts - open when archiving the original, per D4
- src/immich/albums/album-writer.ts - open when moving the albums from the original to the new photo

### Architecture

- [Immich's edit rules](https://github.com/immich-app/immich/blob/v4.0.1/server/src/dtos/editing.dto.ts) - open when saving a crop: whole-pixel crops, and turns of 0, 90, 180 or 270 degrees only
- [Immich's edit and copy services](https://github.com/immich-app/immich/blob/v4.0.1/server/src/services/asset.service.ts) - open when saving: which photos it refuses to edit, and why its copy call is not used
- [react-easy-crop](https://github.com/ValentinH/react-easy-crop) - open when designing the frame, since it is the suggested library
