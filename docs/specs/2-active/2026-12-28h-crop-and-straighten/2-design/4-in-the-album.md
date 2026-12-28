---
created: 2026-12-28
updated: 2026-12-28
---

# The Cropped Photo In The Open Album

The album is not read again after a save. The server answers with the photo as Immich now has it, and the page swaps it in.

## Table of Contents

1. [Swapping The Photo In](#swapping-the-photo-in)
2. [Undoing In The Open Album](#undoing-in-the-open-album)
3. [The Address Of A Replaced Photo](#the-address-of-a-replaced-photo)
4. [The Crop Tool Has No Address](#the-crop-tool-has-no-address)
5. [Learning That Immich Has Redrawn A Photo](#learning-that-immich-has-redrawn-a-photo)
6. [Showing The New Picture](#showing-the-new-picture)

## Swapping The Photo In

SessionCropper shows the outcome in one change to the session, so the view is drawn once:

| Part of the session | After an edit                            | After a new photo                                                          |
|---------------------|------------------------------------------|----------------------------------------------------------------------------|
| Album               | The photo is replaced, with its new size | The new photo is replaced in, then the photos are sorted                   |
| Marks               | Unchanged                                | A pick moves to the new photo, and a cull goes                             |
| Looked at           | Unchanged                                | Moves to the new photo                                                     |
| Groups              | Unchanged                                | The new photo takes the old one's place, and the group keeps its ID        |
| Other albums        | Unchanged                                | The albums the new photo joined, but for the open one, as AlbumChange does |
| Undo history        | A CropStep is added                      | The same                                                                   |

PhotoReplacement (new) does the first four, in src/culling, and passes the photos through CullState.sortPhotos so that groups keep their order. It swaps the photo and the groups' IDs in one step, not through CullState.replaceAlbum, which ends a group left with one photo. It drops a photo that already has the new ID, so that repeating an undo never lists one twice.

The new photo is in the open album when that is the timeline, or one of the albums it joined. Otherwise the user may only view the open album. The photo then leaves the view as an archived one does, the next one shows, and the message says why.

## Undoing In The Open Album

- The photo from UndoneCrop takes the cropped one's place, with the mark it had before. An undone edit keeps the mark it has now.
- When the cropped photo is not in the open album, AlbumReloader.reload brings the original back.
- When undoing fails, AlbumReloader.reload shows what Immich now holds, and the step stays in the history.
- Culls of the original come back to the history by themselves, since UndoHistory.findLast lists a cull only while its photo is culled.

## The Address Of A Replaced Photo

The address names the original, which has left the album. Without more, useMissingView would show the next photo.

SessionContents gains replacedPhotos, a ReplacedPhotos (new), which leads from a replaced photo's ID to its successor. useReplacedAddress (new) puts the successor into the address before ViewFinder.find reads it, then replaces the address in the browser. This covers these cases:

- Saving: the view of one photo shows the new photo, with no step added to the history.
- Going back to a step that names the original, alone or in a comparison: the new photo shows.
- Undo: the lead turns round, and the original shows again.
- Levelling a levelled photo: the leads follow on, so the first address reaches the last photo.
- The grid: the photo last open and the kept selection are led the same way. This comes before useScreen drops a last photo that has gone, so that Undo in the grid puts the focus on the original.

A reload forgets the leads. The current address is right by then, and an older step opens the grid and says why, as for any photo that has gone.

## The Crop Tool Has No Address

It is a state of the view of one photo, held by useCropping (new). Going back while it is open leaves the photo's view, as from any photo, and changes nothing. A reload shows the photo without the tool. An address would have to restore an unsaved frame or open an empty one, and neither was asked for.

## Learning That Immich Has Redrawn A Photo

Immich v4.0.1 answers an edit at once, and redraws the pictures in a background job. The job's last act is to write the photo's width and height, which also moves updatedAt on. RedrawWaiter therefore:

1. Has the photo's details from before the edit.
2. Sends the edit, then reads the details as a baseline. It must be read after the edit, since Immich moves updatedAt on while it stores one.
3. Reads them every 500 ms until the size differs from before the edit, or updatedAt is later than the baseline.
4. Gives up after 30 seconds.

A changed size settles it alone, even in the baseline, since only the job writes the size. updatedAt covers a crop moved without changing its size.

## Showing The New Picture

Immich lets the browser keep a picture for a day, under an address that an edit does not change. Photo gains pictureVersion: updatedAt for an edited photo, and null for any other. PageApi.getImageUrl adds it as v, so each edit has an address of its own. An unedited photo's address stays as it is, and so does what the browser holds for it.

The key that ShownView, in album-screen.tsx, gives the view of one photo gains the version. After a save the view is thus built again: the tool closes, and the full size is downloaded afresh.
