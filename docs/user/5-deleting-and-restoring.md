# Deleting and Restoring

Deleting moves photos to Immich's trash. This page never deletes them permanently, and refuses to delete at all when Immich's trash is turned off.

Deleting a photo removes it from every album it is in, not only the one you are culling. The other albums it is in show first.

## What Each Delete Takes

| Button              | Side by side                               | In the album grid                                               |
|---------------------|--------------------------------------------|-----------------------------------------------------------------|
| Delete the unpicked | The photos you are comparing, except picks | Every photo without a pick, of the year chosen if you chose one |
| Delete the culled   | The culled photos you are comparing        | Every culled photo in the album, whatever the year              |

In the grid, "Delete the unpicked" is the one to be careful with:

- It takes photos you have not looked at, and videos. To check them first, choose "Unpicked" and "All orientations".
- It ignores every filter but the year. When a filter hides some of the unpicked, the button says how many.
- It needs at least one pick, and one from the year chosen if you chose one.
- The timeline does not have it.

## Undo

The undo button, in every view, takes back the latest cull, delete, archive, crop or removal from an album, then the one before it. It names what comes next.

- Photos culled together come back together, and photos return with their marks.
- It has nothing to undo once you reload the page or open another album.

## Archiving

Archiving happens at once, and undo takes it back.

- With one photo open, "Archive" takes it and shows the next one.
- Side by side, "Archive" takes the photo with the focus, or the one whose button you press.
- In the grid, "Archive the selected" takes every photo selected.
- An archived photo keeps its pick, but loses a cull.
- Archived photos stay in their albums in Immich, but this page never shows or deletes them.

## Getting a Photo Back Later

- Deleted: open Trash in Immich, select the photo and restore it. Immich empties its trash after a set number of days, 30 unless you changed it.
- Archived: open Archive in Immich, select the photo and unarchive it.

A culled photo you restore in Immich keeps its cull. Take the cull off, or the next "Delete the culled" takes it again.
